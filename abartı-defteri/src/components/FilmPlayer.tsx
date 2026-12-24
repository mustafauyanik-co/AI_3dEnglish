import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Film,
  Loader2,
  Maximize,
  Mic,
  Pause,
  Play,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Episode, ExpressionKey, Scene, StoryMode } from '../types';
import { EXPRESSIONS, EXPRESSION_MAP } from '../data/character';
import { musicEngine } from '../lib/music';
import { lipSyncEngine } from '../lib/lipSync';
import { SceneBackdrop } from './SceneBackdrop';
import { PracticeLab } from './PracticeLab';
import { resolveScenePhoto } from '../data/photos';
import { CPP_STYLES, getCppStyle } from '../data/cppStyles';
import type { CharacterAction } from './RiggedCharacter';

interface FilmPlayerProps {
  episode: Episode;
  episodes: Episode[];
  onSelectEpisode: (id: string) => void;
  activeSceneIndex: number;
  onSelectScene: (index: number) => void;
  mode: StoryMode;
  onModeChange: (mode: StoryMode) => void;
  isGeneratingVideo: Record<string, boolean>;
  isGeneratingAudio: Record<string, boolean>;
  onGenerateVideo: (scene: Scene, mode: StoryMode) => void;
  onGenerateAudio: (scene: Scene, mode: StoryMode) => void;
  errorBanner: string | null;
  onClearError: () => void;
}

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function FilmPlayer({
  episode,
  episodes,
  onSelectEpisode,
  activeSceneIndex,
  onSelectScene,
  mode,
  onModeChange,
  isGeneratingVideo,
  isGeneratingAudio,
  onGenerateVideo,
  onGenerateAudio,
  errorBanner,
  onClearError,
}: FilmPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [useBrowserSpeech, setUseBrowserSpeech] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [sceneProgress, setSceneProgress] = useState(0); // SINGLE source of truth: 0..1
  const [liveCharIdx, setLiveCharIdx] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [actionOverride, setActionOverride] = useState<CharacterAction | null>(null);
  const [expressionOverride, setExpressionOverride] = useState<ExpressionKey | null>(null);
  const [cppStyleId, setCppStyleId] = useState<string>('natural');
  const [cppRenders, setCppRenders] = useState<
    Record<
      string,
      {
        videoUrl: string;
        videoFilename: string;
        sourceUrl: string;
        sourceFilename: string;
      }
    >
  >({});
  const [isRenderingCpp, setIsRenderingCpp] = useState(false);
  const [showCppPreview, setShowCppPreview] = useState(false);
  const [cppError, setCppError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const speechTokenRef = useRef(0);
  const activeSceneIndexRef = useRef(activeSceneIndex);
  const maxCharRef = useRef(0);
  const mutedElapsedRef = useRef(0);
  activeSceneIndexRef.current = activeSceneIndex;

  const scene = episode.scenes[activeSceneIndex] ?? episode.scenes[0];
  const sceneKey = `${scene.id}:${mode}`;
  const activeCppStyle = useMemo(() => getCppStyle(cppStyleId), [cppStyleId]);
  const cppRenderKey = `${scene.id}:${cppStyleId}`;
  const currentCppRender = cppRenders[cppRenderKey] ?? null;
  const currentAsset = scene.assets[mode];
  const hasRealVideo = Boolean(currentAsset.videoUrl);
  const showingCppVideo = Boolean(showCppPreview && currentCppRender && !hasRealVideo);
  const hasRealAudio = Boolean(currentAsset.audioUrl);

  const totalEpisodeDuration = useMemo(
    () => episode.scenes.reduce((sum, s) => sum + s.durationSeconds, 0),
    [episode.scenes]
  );

  const sceneStartOffset = useMemo(
    () =>
      episode.scenes
        .slice(0, activeSceneIndex)
        .reduce((sum, s) => sum + s.durationSeconds, 0),
    [episode.scenes, activeSceneIndex]
  );

  const renderedCount = useMemo(
    () => episode.scenes.filter((s) => Boolean(s.assets[mode].videoUrl)).length,
    [episode.scenes, mode]
  );

  // EXACT SAME normalized script used for SpeechSynthesis, WAV alignment, lip-sync, and subtitles!
  const rawSubtitle = mode === 'abarti' ? scene.abartiText : scene.gercekText;
  const spokenText = useMemo(
    () => rawSubtitle.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim(),
    [rawSubtitle]
  );
  const exprInfo = EXPRESSION_MAP[scene.expression];

  // Sentence segments computed directly from spokenText -> ZERO character offset drift!
  const subtitleSegments = useMemo(() => {
    const segments: { text: string; start: number; end: number }[] = [];
    const re = /[^.!?]+[.!?]+|[^.!?]+$/g;
    let match: RegExpExecArray | null;
    while ((match = re.exec(spokenText)) !== null) {
      const trimmed = match[0].trim();
      if (trimmed) {
        segments.push({
          text: trimmed,
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }
    if (segments.length === 0) {
      segments.push({ text: spokenText, start: 0, end: spokenText.length });
    }
    return segments;
  }, [spokenText]);

  const activeChunkText = useMemo(() => {
    if (subtitleSegments.length <= 1) return spokenText;
    const hit =
      subtitleSegments.find((seg) => liveCharIdx >= seg.start && liveCharIdx < seg.end) ??
      subtitleSegments[subtitleSegments.length - 1];
    return hit.text;
  }, [subtitleSegments, liveCharIdx, spokenText]);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const clearTransitionTimer = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  // Invalidate any stale async SpeechSynthesis callbacks immediately
  const stopBrowserSpeech = () => {
    speechTokenRef.current += 1;
    clearAdvanceTimer();
    lipSyncEngine.stopSpeech();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Advance cleanly to the next scene right after the active audio/speech ends
  const advanceToNextScene = (delayMs = 280) => {
    clearAdvanceTimer();
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      const curIdx = activeSceneIndexRef.current;
      if (curIdx < episode.scenes.length - 1) {
        clearTransitionTimer();
        setIsTransitioning(true);
        transitionTimerRef.current = window.setTimeout(() => {
          onSelectScene(curIdx + 1);
          setSceneProgress(0);
          setLiveCharIdx(0);
          maxCharRef.current = 0;
          mutedElapsedRef.current = 0;
          transitionTimerRef.current = window.setTimeout(() => {
            setIsTransitioning(false);
            transitionTimerRef.current = null;
          }, 180);
        }, 120);
      } else {
        setIsTransitioning(false);
        setIsPlaying(false);
        setSceneProgress(1);
        setLiveCharIdx(spokenText.length);
      }
    }, delayMs);
  };

  // Sync Web Audio background motif
  useEffect(() => {
    musicEngine.setMuted(isMuted || hasRealVideo);
    musicEngine.setMode(mode);
    if (isPlaying && !hasRealVideo) {
      musicEngine.start(mode);
    } else {
      musicEngine.stop();
    }
    return () => {
      musicEngine.stop();
    };
  }, [isPlaying, mode, isMuted, hasRealVideo]);

  // Reset scene progress & audio cleanly whenever scene, mode, or episode changes
  useEffect(() => {
    setSceneProgress(0);
    setLiveCharIdx(0);
    maxCharRef.current = 0;
    mutedElapsedRef.current = 0;
    setActionOverride(null);
    setExpressionOverride(null);
    setShowCppPreview(false);
    setCppError(null);
    stopBrowserSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      if (isPlaying) {
        void videoRef.current.play().catch(() => {});
      }
    }
  }, [activeSceneIndex, mode, episode.id]);

  // Guarantee transition overlay never lingers on episode or mode switch
  useEffect(() => {
    clearTransitionTimer();
    setIsTransitioning(false);
  }, [mode, episode.id]);

  // Clean up timers & speech on unmount
  useEffect(() => {
    return () => {
      stopBrowserSpeech();
      clearTransitionTimer();
    };
  }, []);

  // Start the REAL synchronized voiceover for this scene (WAV or en-US SpeechSynthesis with token guard)
  useEffect(() => {
    if (!isPlaying) {
      stopBrowserSpeech();
      if (audioRef.current) audioRef.current.pause();
      return;
    }

    if (hasRealAudio && audioRef.current) {
      stopBrowserSpeech();
      lipSyncEngine.setScriptForAudio(spokenText);
      lipSyncEngine.attachAudioElement(audioRef.current);
      audioRef.current.muted = isMuted;
      audioRef.current.playbackRate = speechRate;
      void audioRef.current.play().catch(() => {});
      return;
    }

    if (
      !hasRealVideo &&
      !isMuted &&
      useBrowserSpeech &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      stopBrowserSpeech();
      const myToken = speechTokenRef.current;
      const utt = new SpeechSynthesisUtterance(spokenText);
      utt.lang = 'en-US';
      const voices = window.speechSynthesis.getVoices();
      const enVoice =
        voices.find((v) => v.lang === 'en-US' && !v.name.toLowerCase().includes('bad')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (enVoice) utt.voice = enVoice;
      const baseRate = episode.cefrLevel === 'A2' ? 0.88 : mode === 'abarti' ? 0.96 : 0.92;
      utt.rate = baseRate * speechRate;
      utt.pitch = mode === 'abarti' ? 1.05 : 1.02;

      utt.onstart = () => {
        if (speechTokenRef.current !== myToken) return;
        maxCharRef.current = 0;
        lipSyncEngine.startSpeech(spokenText, utt.rate);
        lipSyncEngine.onSpeechWord(spokenText, 0, utt.rate);
      };
      utt.onboundary = (event) => {
        if (speechTokenRef.current !== myToken) return;
        if (typeof event.charIndex === 'number') {
          const clampedIdx = Math.min(spokenText.length, Math.max(0, event.charIndex));
          maxCharRef.current = Math.max(maxCharRef.current, clampedIdx);
          lipSyncEngine.onSpeechWord(spokenText, clampedIdx, utt.rate);
        }
      };
      utt.onend = () => {
        if (speechTokenRef.current !== myToken) return;
        lipSyncEngine.stopSpeech();
        setSceneProgress(1);
        setLiveCharIdx(spokenText.length);
        // Cut to next scene right when narration ACTUALLY finishes — NEVER mid-sentence!
        advanceToNextScene(260);
      };
      utt.onerror = () => {
        if (speechTokenRef.current !== myToken) return;
        lipSyncEngine.stopSpeech();
      };

      window.speechSynthesis.speak(utt);
    } else {
      lipSyncEngine.stopSpeech();
    }

    return () => {
      stopBrowserSpeech();
    };
  }, [
    isPlaying,
    activeSceneIndex,
    mode,
    episode.id,
    episode.cefrLevel,
    hasRealAudio,
    hasRealVideo,
    isMuted,
    useBrowserSpeech,
    speechRate,
    spokenText,
  ]);

  // SINGLE SYNCHRONIZED CLOCK (50ms): drives progress bar, photo motion, timestamp, AND subtitle together!
  useEffect(() => {
    if (!isPlaying) return;
    const isSilentFallback = !hasRealVideo && !hasRealAudio && (isMuted || !useBrowserSpeech);
    const silentDurationSec = Math.min(12, Math.max(6, scene.durationSeconds));

    const id = window.setInterval(() => {
      if (hasRealVideo && videoRef.current && videoRef.current.duration > 0) {
        const ratio = Math.min(1, Math.max(0, videoRef.current.currentTime / videoRef.current.duration));
        setSceneProgress(ratio);
        setLiveCharIdx(Math.floor(ratio * spokenText.length));
        return;
      }

      if (hasRealAudio && audioRef.current && audioRef.current.duration > 0) {
        const ratio = Math.min(1, Math.max(0, audioRef.current.currentTime / audioRef.current.duration));
        setSceneProgress(ratio);
        setLiveCharIdx(Math.floor(ratio * spokenText.length));
        return;
      }

      if (isSilentFallback) {
        mutedElapsedRef.current += 0.05;
        const ratio = Math.min(1, mutedElapsedRef.current / silentDurationSec);
        setSceneProgress(ratio);
        setLiveCharIdx(Math.floor(ratio * spokenText.length));
        if (ratio >= 1) {
          mutedElapsedRef.current = 0;
          advanceToNextScene(250);
        }
        return;
      }

      // Live browser SpeechSynthesis clock — strictly monotonic from real onboundary / lipSyncEngine!
      const engineIdx = lipSyncEngine.getActiveCharIndex();
      const nextIdx = Math.min(spokenText.length, Math.max(maxCharRef.current, engineIdx));
      maxCharRef.current = nextIdx;
      const ratio = spokenText.length > 0 ? nextIdx / spokenText.length : 0;
      setLiveCharIdx(nextIdx);
      setSceneProgress(Math.min(0.995, ratio));
    }, 50);

    return () => window.clearInterval(id);
  }, [isPlaying, hasRealVideo, hasRealAudio, isMuted, useBrowserSpeech, spokenText, scene.durationSeconds]);

  // Sync play/pause on real HTML5 <video>
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !hasRealVideo) return;
    v.muted = isMuted;
    if (isPlaying) {
      void v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [isPlaying, isMuted, hasRealVideo]);

  const handleTogglePlay = () => {
    if (!isPlaying && activeSceneIndex === episode.scenes.length - 1 && sceneProgress >= 0.99) {
      onSelectScene(0);
      setSceneProgress(0);
      setLiveCharIdx(0);
      maxCharRef.current = 0;
      mutedElapsedRef.current = 0;
    }
    setIsPlaying((p) => !p);
  };

  const handleModeSwitch = (nextMode: StoryMode) => {
    if (nextMode === mode) return;
    musicEngine.playSwitchSfx(nextMode);
    onModeChange(nextMode);
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.().catch(() => {});
    }
  };

  const handleRenderCppVideo = async () => {
    setIsRenderingCpp(true);
    setCppError(null);
    try {
      const resp = await fetch('/api/render-cpp-style', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: scene.id,
          title: scene.title,
          styleId: activeCppStyle.id,
          palette: activeCppStyle.palette,
          wetRoad: activeCppStyle.cppWetRoad,
          fogDensity: activeCppStyle.cppFogDensity,
          cameraOrbit: activeCppStyle.cppCameraOrbit,
          durationSeconds: 3,
          mode,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.videoUrl) {
        throw new Error(data?.error || 'C++ 3D video üretilemedi.');
      }
      setCppRenders((prev) => ({
        ...prev,
        [cppRenderKey]: {
          videoUrl: data.videoUrl,
          videoFilename: data.videoFilename,
          sourceUrl: data.sourceUrl,
          sourceFilename: data.sourceFilename,
        },
      }));
      setShowCppPreview(true);
    } catch (err) {
      setCppError(err instanceof Error ? err.message : 'C++ 3D render sırasında hata oluştu.');
    } finally {
      setIsRenderingCpp(false);
    }
  };

  const currentOverallTime = sceneStartOffset + sceneProgress * scene.durationSeconds;

  return (
    <div className="space-y-8">
      {/* Episode header strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#1C2430]/60">
            <span>Episode {episode.episodeNumber}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#223047]">{episode.cefrLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{episode.topic}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatTime(totalEpisodeDuration)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {renderedCount}/{episode.scenes.length} video hazır
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C2430]">
            {episode.title}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#1C2430]/72 leading-relaxed">
            {episode.logline}
          </p>
        </div>

        {/* Episode picker + Everyday / Epic switch */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {episodes.length > 1 && (
            <select
              aria-label="Bölüm seç"
              value={episode.id}
              onChange={(e) => {
                setIsPlaying(false);
                onSelectEpisode(e.target.value);
              }}
              className="h-10 rounded-xl border border-[#1C2430]/12 bg-white px-3 text-sm text-[#1C2430] focus:outline-none focus:ring-2 focus:ring-[#4A76A8]"
            >
              {episodes.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  Ep {ep.episodeNumber}: {ep.title}
                </option>
              ))}
            </select>
          )}

          <div
            className="inline-flex items-center p-1 bg-[#EEECE6] rounded-xl"
            role="tablist"
            aria-label="Anlatım modu"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'gercek'}
              onClick={() => handleModeSwitch('gercek')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                mode === 'gercek'
                  ? 'bg-white text-[#1C2430] shadow-sm'
                  : 'text-[#1C2430]/65 hover:text-[#1C2430]'
              }`}
            >
              Real Story
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'abarti'}
              onClick={() => handleModeSwitch('abarti')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                mode === 'abarti'
                  ? 'bg-[#223047] text-[#F2C14E] shadow-sm'
                  : 'text-[#1C2430]/65 hover:text-[#1C2430]'
              }`}
            >
              Epic Story
            </button>
          </div>
        </div>
      </div>

      {/* API Error notice */}
      {errorBanner && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <p>{errorBanner}</p>
          <button
            type="button"
            onClick={onClearError}
            className="text-xs font-medium underline whitespace-nowrap shrink-0"
          >
            Kapat
          </button>
        </div>
      )}

      {/* Main 16:9 Cinema Stage */}
      <div className="bg-white rounded-2xl border border-[#1C2430]/8 overflow-hidden shadow-sm">
        <div
          ref={stageRef}
          className="relative w-full aspect-video bg-[#1C2430] overflow-hidden"
        >
          {hasRealVideo ? (
            <video
              ref={videoRef}
              src={currentAsset.videoUrl}
              playsInline
              onEnded={() => {
                if (activeSceneIndex < episode.scenes.length - 1) {
                  onSelectScene(activeSceneIndex + 1);
                } else {
                  setIsPlaying(false);
                }
              }}
              className="w-full h-full object-cover"
            />
          ) : showingCppVideo && currentCppRender ? (
            <video
              src={currentCppRender.videoUrl}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <SceneBackdrop
              scene={scene}
              mode={mode}
              isPlaying={isPlaying}
              progress={sceneProgress}
              actionOverride={actionOverride}
              expressionOverride={expressionOverride}
              cppStyle={activeCppStyle}
            />
          )}

          {/* Hidden WAV audio element when generated TTS exists */}
          {hasRealAudio && (
            <audio
              ref={audioRef}
              src={currentAsset.audioUrl}
              preload="auto"
              onEnded={() => {
                if (isPlaying) {
                  setSceneProgress(1);
                  setLiveCharIdx(spokenText.length);
                  advanceToNextScene(280);
                }
              }}
            />
          )}

          {/* Brief subtle cinema dip between scenes */}
          <div
            className={`absolute inset-0 pointer-events-none z-40 transition-opacity duration-200 ease-out ${
              isTransitioning ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ background: 'rgba(10,16,26,0.38)' }}
          />

          {/* Quiet top-left scene title overlay (no backdrop-blur over WebGL) */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-4 pointer-events-none z-30">
            <div
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
                mode === 'abarti'
                  ? 'bg-[#162238]/82 text-white border border-white/15'
                  : 'bg-white/92 text-[#1C2430] border border-[#1C2430]/12'
              }`}
            >
              Sahne {activeSceneIndex + 1}/{episode.scenes.length} · {scene.title}
              <span className="mx-2 opacity-40">·</span>
              <span>
                {hasRealVideo
                  ? 'AI Video'
                  : showingCppVideo
                  ? `C++ 3D · ${activeCppStyle.label}`
                  : `Ege Sunucu · ${activeCppStyle.label}`}
              </span>
            </div>

            {(isGeneratingVideo[sceneKey] || isRenderingCpp) && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#223047]/92 text-white text-xs font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F2C14E]" />
                {isRenderingCpp ? 'C++ 3D derleniyor…' : 'Video üretiliyor…'}
              </div>
            )}
          </div>

          {/* Center click-to-play overlay when paused */}
          {!isPlaying && !isGeneratingVideo[sceneKey] && (
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label="Oynat"
              className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#223047]/90 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F2C14E] z-30"
            >
              <Play className="w-7 h-7 ml-1" />
            </button>
          )}

          {/* Clean synchronized English sentence subtitle overlay */}
          {showSubtitles && (
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 pointer-events-none flex justify-center z-30">
              <p className="max-w-3xl text-center text-sm sm:text-lg font-medium text-white leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.92)]">
                {activeChunkText}
              </p>
            </div>
          )}
        </div>

        {/* Segmented Scene Timeline locked to exact sceneProgress */}
        <div className="px-4 sm:px-6 pt-4 pb-2 flex items-center gap-1.5">
          {episode.scenes.map((s, idx) => {
            const isActive = idx === activeSceneIndex;
            const rendered = Boolean(s.assets[mode].videoUrl);
            const pct = isActive
              ? Math.min(100, sceneProgress * 100)
              : idx < activeSceneIndex
              ? 100
              : 0;

            return (
              <button
                key={s.id}
                type="button"
                title={`Sahne ${idx + 1}: ${s.title}`}
                onClick={() => onSelectScene(idx)}
                style={{ flexGrow: s.durationSeconds }}
                className={`relative h-2 rounded-full overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A76A8] ${
                  rendered ? 'bg-[#4A76A8]/25' : 'bg-[#1C2430]/12'
                }`}
              >
                <span
                  className={`block h-full transition-all duration-100 ${
                    mode === 'abarti' ? 'bg-[#E5AF2E]' : 'bg-[#223047]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </button>
            );
          })}
        </div>

        {/* Transport Controls Bar */}
        <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C2430]/6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectScene(Math.max(0, activeSceneIndex - 1))}
              disabled={activeSceneIndex === 0}
              aria-label="Önceki sahne"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1C2430] hover:bg-[#F7F6F2] disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#223047] text-white text-xs font-medium hover:bg-[#1C2430] transition-colors whitespace-nowrap"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Duraklat' : 'Oynat'}
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectScene(Math.min(episode.scenes.length - 1, activeSceneIndex + 1))
              }
              disabled={activeSceneIndex === episode.scenes.length - 1}
              aria-label="Sonraki sahne"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1C2430] hover:bg-[#F7F6F2] disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <span className="ml-2 font-mono text-xs tabular-nums text-[#1C2430]/70">
              {formatTime(currentOverallTime)} / {formatTime(totalEpisodeDuration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Konuşma hızı"
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="h-9 rounded-lg border border-[#1C2430]/12 bg-[#F7F6F2] px-2 text-xs font-medium text-[#1C2430] focus:outline-none focus:ring-2 focus:ring-[#4A76A8]"
            >
              <option value={0.75}>0.75x Very Slow</option>
              <option value={0.9}>0.9x Easy A2</option>
              <option value={1.0}>1.0x Normal</option>
              <option value={1.15}>1.15x Fast</option>
            </select>

            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                showSubtitles
                  ? 'bg-[#E6EEF6] text-[#223047]'
                  : 'text-[#1C2430]/60 hover:bg-[#F7F6F2]'
              }`}
            >
              <Subtitles className="w-4 h-4" />
              {showSubtitles ? 'CC On' : 'CC Off'}
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-[#1C2430]/80 hover:bg-[#F7F6F2] transition-colors whitespace-nowrap"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {isMuted ? 'Sessiz' : 'Ses Açık'}
            </button>

            {!hasRealAudio && !hasRealVideo && (
              <button
                type="button"
                onClick={() => {
                  const next = !useBrowserSpeech;
                  setUseBrowserSpeech(next);
                  if (!next) stopBrowserSpeech();
                }}
                className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  useBrowserSpeech
                    ? 'bg-[#E6EEF6] text-[#223047]'
                    : 'text-[#1C2430]/60 hover:bg-[#F7F6F2]'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                {useBrowserSpeech ? 'EN Voice On' : 'EN Voice Off'}
              </button>
            )}

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Tam ekran"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1C2430]/80 hover:bg-[#F7F6F2] transition-colors"
            >
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sinematik Film Stili (cpp-3d-styles recipes) */}
        {!hasRealVideo && (
          <div className="px-4 sm:px-6 py-3 bg-[#F5F4EF] border-t border-[#1C2430]/6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#1C2430]/60 mr-1">
              Sinematik Stil:
            </span>
            {CPP_STYLES.map((style) => {
              const active = style.id === cppStyleId;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    setCppStyleId(style.id);
                    setShowCppPreview(false);
                    setCppError(null);
                  }}
                  title={`${style.label} — ${style.subtitle}`}
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#223047] text-white'
                      : 'bg-white border border-[#1C2430]/10 text-[#1C2430]/80 hover:bg-[#EEECE6]'
                  }`}
                >
                  <span className="inline-flex w-6 h-3 rounded-sm overflow-hidden shrink-0 border border-black/10">
                    {style.palette.slice(0, 4).map((hex, i) => (
                      <span
                        key={i}
                        className="flex-1 h-full"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span>{style.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Live Articulated 3D Host Gesture & Expression Controls */}
        {!hasRealVideo && (
          <div className="px-4 sm:px-6 py-3 bg-[#FAF9F6] border-t border-[#1C2430]/6 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-[#1C2430]/55 mr-1">
                Anlatıcı Jest:
              </span>
              {(
                [
                  { id: 'explain', label: 'Anlat' },
                  { id: 'pointRight', label: 'Göster' },
                  { id: 'count', label: 'Say' },
                  { id: 'shrug', label: 'Omuz Silk' },
                  { id: 'listen', label: 'Dinle' },
                  { id: 'wave', label: 'El Salla' },
                  { id: 'think', label: 'Düşün' },
                  { id: 'laugh', label: 'Gül' },
                  { id: 'shock', label: 'Şaşır' },
                  { id: 'sad', label: 'Üzül' },
                ] as { id: CharacterAction; label: string }[]
              ).map((act) => {
                const active = actionOverride === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setActionOverride(active ? null : act.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#223047] text-[#F2C14E]'
                        : 'bg-white border border-[#1C2430]/10 text-[#1C2430]/80 hover:bg-[#EEECE6]'
                    }`}
                  >
                    {act.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-[#1C2430]/55 mr-1">
                Mimik:
              </span>
              {EXPRESSIONS.map((ex) => {
                const active = (expressionOverride ?? scene.expression) === ex.key;
                return (
                  <button
                    key={ex.key}
                    type="button"
                    onClick={() => setExpressionOverride(ex.key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#4A76A8] text-white'
                        : 'bg-white border border-[#1C2430]/10 text-[#1C2430]/75 hover:bg-[#EEECE6]'
                    }`}
                  >
                    {ex.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Current Scene Studio Action Strip */}
      <div className="bg-white rounded-2xl border border-[#1C2430]/8 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src={exprInfo.image}
              alt={exprInfo.label}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover object-top bg-[#DBDADF] shrink-0"
            />
            <div>
              <p className="text-xs text-[#1C2430]/55">
                {scene.beat} · {scene.durationSeconds} sn · {exprInfo.label}
              </p>
              <h2 className="text-lg font-semibold text-[#1C2430]">{scene.title}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <p className="text-xs font-medium text-[#4A76A8]">Real Story</p>
              <p className="text-sm text-[#1C2430]/80 mt-0.5">{scene.gercekBadge}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#5E3A26]">Epic Story</p>
              <p className="text-sm text-[#1C2430]/80 mt-0.5">{scene.abartiBadge}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col lg:items-end gap-2.5">
          <div className="flex flex-wrap lg:justify-end gap-2">
            <button
              type="button"
              disabled={isRenderingCpp}
              onClick={handleRenderCppVideo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#223047] text-[#F2C14E] text-xs font-medium hover:bg-[#1C2430] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {isRenderingCpp ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Code2 className="w-4 h-4" />
              )}
              {isRenderingCpp ? 'C++ Derleniyor…' : 'C++ 3D Video Üret (MP4)'}
            </button>

            <button
              type="button"
              disabled={Boolean(isGeneratingVideo[sceneKey])}
              onClick={() => onGenerateVideo(scene, mode)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A76A8] text-white text-xs font-medium hover:bg-[#3A6492] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {isGeneratingVideo[sceneKey] ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Film className="w-4 h-4" />
              )}
              {hasRealVideo ? 'AI Video Yenile' : 'AI Video Üret'}
            </button>

            <button
              type="button"
              disabled={Boolean(isGeneratingAudio[sceneKey])}
              onClick={() => onGenerateAudio(scene, mode)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F6F2] text-[#1C2430] text-xs font-medium hover:bg-[#EEECE6] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {isGeneratingAudio[sceneKey] ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              {hasRealAudio ? 'Sesi Yenile' : 'EN Ses Üret'}
            </button>
          </div>

          {(currentCppRender || (hasRealVideo && currentAsset.videoUrl)) && (
            <div className="flex flex-wrap lg:justify-end gap-2">
              {currentCppRender && !hasRealVideo && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowCppPreview((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEECE6] text-[#1C2430] text-xs font-medium hover:bg-[#E2DFD6] transition-colors whitespace-nowrap"
                  >
                    {showCppPreview ? 'Ege Sunucuya Dön' : 'C++ Klibi İzle'}
                  </button>
                  <a
                    href={currentCppRender.videoUrl}
                    download={currentCppRender.videoFilename}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6EEF6] text-[#223047] text-xs font-medium hover:bg-[#D5E4F2] transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    C++ MP4
                  </a>
                  <a
                    href={currentCppRender.sourceUrl}
                    download={currentCppRender.sourceFilename}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F6F2] text-[#1C2430] border border-[#1C2430]/10 text-xs font-medium hover:bg-[#EEECE6] transition-colors whitespace-nowrap"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    .cpp Kaynak
                  </a>
                </>
              )}

              {hasRealVideo && currentAsset.videoUrl && (
                <a
                  href={currentAsset.videoUrl}
                  download={currentAsset.videoFilename || `${scene.id}_${mode}.mp4`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6EEF6] text-[#223047] text-xs font-medium hover:bg-[#D5E4F2] transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  MP4 İndir
                </a>
              )}
            </div>
          )}

          {cppError && (
            <p className="text-xs text-rose-700 text-right">{cppError}</p>
          )}
        </div>
      </div>

      {/* Integrated Interactive Speaking & Listening Lab */}
      <PracticeLab
        episode={episode}
        compact
        onJumpToScene={(idx) => {
          onSelectScene(idx);
          setIsPlaying(true);
          stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
      />

      {/* Episode Scene Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1C2430]">Bölüm Sahneleri</h3>
          <p className="text-xs text-[#1C2430]/55">{episode.moral}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {episode.scenes.map((s, idx) => {
            const active = idx === activeSceneIndex;
            const rendered = Boolean(s.assets[mode].videoUrl);
            const photo = resolveScenePhoto(s.photoKey, s.settingTheme);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectScene(idx)}
                className={`text-left rounded-xl p-2 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A76A8] ${
                  active
                    ? 'bg-[#223047] text-white border-[#223047]'
                    : 'bg-white text-[#1C2430] border-[#1C2430]/8 hover:bg-[#F7F6F2]'
                }`}
              >
                <div className="relative aspect-video rounded-lg overflow-hidden mb-2 bg-[#1C2430]/10">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#162030]/75 text-[10px] font-mono text-white tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <p className="text-xs font-medium leading-snug line-clamp-2 px-0.5">{s.title}</p>
                <p
                  className={`text-[11px] mt-1 tabular-nums px-0.5 ${
                    active ? 'text-white/70' : 'text-[#1C2430]/50'
                  }`}
                >
                  {s.durationSeconds} sn · {rendered ? 'Video' : 'Foto'}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
