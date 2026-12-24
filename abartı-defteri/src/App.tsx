import { useEffect, useState } from 'react';
import { Film, Loader2 } from 'lucide-react';
import { INITIAL_EPISODES } from './data/episodes';
import type { AppTab, Episode, Scene, StoryMode } from './types';
import { FilmPlayer } from './components/FilmPlayer';
import { ScenesBoard } from './components/ScenesBoard';
import { CharacterBible } from './components/CharacterBible';
import { EpisodeCreator } from './components/EpisodeCreator';
import { PracticeLab } from './components/PracticeLab';

const STORAGE_KEY = 'ege_english_episodes_v5';

function loadEpisodes(): Episode[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_EPISODES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return INITIAL_EPISODES;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'player', label: 'Oynatıcı' },
  { id: 'practice', label: 'Pratik' },
  { id: 'scenes', label: 'Sahneler' },
  { id: 'character', label: 'Karakter' },
  { id: 'create', label: 'Yeni Bölüm' },
];

export default function App() {
  const [episodes, setEpisodes] = useState<Episode[]>(loadEpisodes);
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>(() => loadEpisodes()[0].id);
  const [activeTab, setActiveTab] = useState<AppTab>('player');
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [mode, setMode] = useState<StoryMode>('abarti');
  const [clipDuration, setClipDuration] = useState(10);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');

  const [isGeneratingVideo, setIsGeneratingVideo] = useState<Record<string, boolean>>({});
  const [isGeneratingAudio, setIsGeneratingAudio] = useState<Record<string, boolean>>({});
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const activeEpisode =
    episodes.find((e) => e.id === activeEpisodeId) ?? episodes[0];

  // Persist episode scripts & generated links safely in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(episodes));
    } catch {
      // ignore quota errors
    }
  }, [episodes]);

  const updateEpisode = (epId: string, updater: (ep: Episode) => Episode) => {
    setEpisodes((prev) => prev.map((ep) => (ep.id === epId ? updater(ep) : ep)));
  };

  const handleUpdateScene = (sceneId: string, patch: Partial<Scene>) => {
    updateEpisode(activeEpisode.id, (ep) => ({
      ...ep,
      scenes: ep.scenes.map((s) => (s.id === sceneId ? { ...s, ...patch } : s)),
    }));
  };

  const handleGenerateVideo = async (scene: Scene, targetMode: StoryMode): Promise<boolean> => {
    const key = `${scene.id}:${targetMode}`;
    setIsGeneratingVideo((prev) => ({ ...prev, [key]: true }));
    setErrorBanner(null);

    try {
      const prompt =
        targetMode === 'abarti' ? scene.videoPromptAbarti : scene.videoPromptGercek;

      const res = await fetch('/api/generate-scene-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: scene.id,
          mode: targetMode,
          prompt,
          durationSeconds: clipDuration,
          resolution,
          aspectRatio: '16:9',
          expression: scene.expression,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Video üretilemedi.');
      }

      updateEpisode(activeEpisode.id, (ep) => ({
        ...ep,
        scenes: ep.scenes.map((s) =>
          s.id === scene.id
            ? {
                ...s,
                assets: {
                  ...s.assets,
                  [targetMode]: {
                    ...s.assets[targetMode],
                    videoUrl: data.url,
                    videoFilename: data.filename,
                    videoDuration: data.durationSeconds,
                  },
                },
              }
            : s
        ),
      }));
      return true;
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Video üretimi başarısız oldu.');
      return false;
    } finally {
      setIsGeneratingVideo((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleGenerateAudio = async (scene: Scene, targetMode: StoryMode) => {
    const key = `${scene.id}:${targetMode}`;
    setIsGeneratingAudio((prev) => ({ ...prev, [key]: true }));
    setErrorBanner(null);

    try {
      const text = targetMode === 'abarti' ? scene.abartiText : scene.gercekText;
      const res = await fetch('/api/generate-voiceover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: scene.id,
          mode: targetMode,
          text,
          language: 'en-US',
          voice: targetMode === 'abarti' ? 'Puck' : 'Kore',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Seslendirme üretilemedi.');
      }

      updateEpisode(activeEpisode.id, (ep) => ({
        ...ep,
        scenes: ep.scenes.map((s) =>
          s.id === scene.id
            ? {
                ...s,
                assets: {
                  ...s.assets,
                  [targetMode]: {
                    ...s.assets[targetMode],
                    audioUrl: data.url,
                    audioFilename: data.filename,
                  },
                },
              }
            : s
        ),
      }));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Seslendirme başarısız oldu.');
    } finally {
      setIsGeneratingAudio((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Batch generate remaining scenes in active mode
  const handleGenerateAllMissing = async () => {
    const pending = activeEpisode.scenes.filter((s) => !s.assets[mode].videoUrl);
    if (pending.length === 0) {
      setActiveTab('scenes');
      return;
    }
    setActiveTab('scenes');
    setIsBatchGenerating(true);
    for (const scene of pending) {
      const ok = await handleGenerateVideo(scene, mode);
      if (!ok) {
        // Stop early on key/quota error so we don't spam failed calls
        break;
      }
    }
    setIsBatchGenerating(false);
  };

  const handleMergeFilm = async () => {
    const filenames = activeEpisode.scenes
      .map((s) => s.assets[mode].videoFilename)
      .filter((n): n is string => Boolean(n));
    if (filenames.length < 2) {
      setErrorBanner('Birleştirmek için en az 2 üretilmiş video klip gereklidir.');
      return;
    }

    setIsMerging(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/merge-videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filenames, title: activeEpisode.title }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Birleştirme başarısız oldu.');
      }
      updateEpisode(activeEpisode.id, (ep) => ({
        ...ep,
        mergedFilmUrl: data.url,
        mergedFilmFilename: data.filename,
      }));
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Video birleştirilemedi.');
    } finally {
      setIsMerging(false);
    }
  };

  const handleEpisodeCreated = (newEpisode: Episode) => {
    setEpisodes((prev) => [newEpisode, ...prev]);
    setActiveEpisodeId(newEpisode.id);
    setActiveSceneIndex(0);
    setActiveTab('player');
  };

  const handleSelectEpisode = (epId: string) => {
    setActiveEpisodeId(epId);
    setActiveSceneIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#1C2430] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F7F6F2]/92 backdrop-blur-md border-b border-[#1C2430]/8">
        <div className="max-w-[1240px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('player')}
            className="font-display text-lg font-bold tracking-tight text-[#223047] whitespace-nowrap shrink-0"
          >
            Abartı Defteri
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#223047]'
                      : 'text-[#1C2430]/60 hover:text-[#1C2430]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#223047]" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            disabled={isBatchGenerating}
            onClick={() => void handleGenerateAllMissing()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#223047] text-white text-xs font-medium hover:bg-[#1C2430] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isBatchGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F2C14E]" />
            ) : (
              <Film className="w-3.5 h-3.5" />
            )}
            {isBatchGenerating ? 'Üretiliyor…' : 'Tüm Sahneleri Üret'}
          </button>
        </div>

        {/* Mobile Nav Row */}
        <div className="md:hidden border-t border-[#1C2430]/6 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#223047] text-white' : 'text-[#1C2430]/65'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-6 py-8 sm:py-10">
        {activeTab === 'player' && (
          <FilmPlayer
            episode={activeEpisode}
            episodes={episodes}
            onSelectEpisode={handleSelectEpisode}
            activeSceneIndex={activeSceneIndex}
            onSelectScene={setActiveSceneIndex}
            mode={mode}
            onModeChange={setMode}
            isGeneratingVideo={isGeneratingVideo}
            isGeneratingAudio={isGeneratingAudio}
            onGenerateVideo={(scene, targetMode) => void handleGenerateVideo(scene, targetMode)}
            onGenerateAudio={(scene, targetMode) => void handleGenerateAudio(scene, targetMode)}
            errorBanner={errorBanner}
            onClearError={() => setErrorBanner(null)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeLab
            episode={activeEpisode}
            onJumpToScene={(idx) => {
              setActiveSceneIndex(idx);
              setActiveTab('player');
            }}
          />
        )}

        {activeTab === 'scenes' && (
          <ScenesBoard
            episode={activeEpisode}
            mode={mode}
            onModeChange={setMode}
            clipDuration={clipDuration}
            onClipDurationChange={setClipDuration}
            resolution={resolution}
            onResolutionChange={setResolution}
            isGeneratingVideo={isGeneratingVideo}
            isGeneratingAudio={isGeneratingAudio}
            isMerging={isMerging}
            onGenerateVideo={(scene, targetMode) => void handleGenerateVideo(scene, targetMode)}
            onGenerateAudio={(scene, targetMode) => void handleGenerateAudio(scene, targetMode)}
            onUpdateScene={handleUpdateScene}
            onWatchScene={(idx) => {
              setActiveSceneIndex(idx);
              setActiveTab('player');
            }}
            onMergeFilm={() => void handleMergeFilm()}
            errorBanner={errorBanner}
            onClearError={() => setErrorBanner(null)}
          />
        )}

        {activeTab === 'character' && <CharacterBible />}

        {activeTab === 'create' && (
          <EpisodeCreator
            nextEpisodeNumber={episodes.length + 1}
            onEpisodeCreated={handleEpisodeCreated}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1C2430]/8 py-6">
        <div className="max-w-[1240px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#1C2430]/55">
          <span>Abartı Defteri · A2–B1 English Speaking & Listening Channel (5–7 min)</span>
          <span>Narrator: Ege (8 Years Old)</span>
        </div>
      </footer>
    </div>
  );
}
