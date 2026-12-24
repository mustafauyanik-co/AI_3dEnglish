import { Download, Film, Layers, Loader2, Mic, Play } from 'lucide-react';
import type { Episode, Scene, StoryMode } from '../types';
import { EXPRESSION_MAP } from '../data/character';
import { resolveScenePhoto } from '../data/photos';

interface ScenesBoardProps {
  episode: Episode;
  mode: StoryMode;
  onModeChange: (mode: StoryMode) => void;
  clipDuration: number;
  onClipDurationChange: (sec: number) => void;
  resolution: '720p' | '1080p';
  onResolutionChange: (res: '720p' | '1080p') => void;
  isGeneratingVideo: Record<string, boolean>;
  isGeneratingAudio: Record<string, boolean>;
  isMerging: boolean;
  onGenerateVideo: (scene: Scene, mode: StoryMode) => void;
  onGenerateAudio: (scene: Scene, mode: StoryMode) => void;
  onUpdateScene: (sceneId: string, patch: Partial<Scene>) => void;
  onWatchScene: (index: number) => void;
  onMergeFilm: () => void;
  errorBanner: string | null;
  onClearError: () => void;
}

export function ScenesBoard({
  episode,
  mode,
  onModeChange,
  clipDuration,
  onClipDurationChange,
  resolution,
  onResolutionChange,
  isGeneratingVideo,
  isGeneratingAudio,
  isMerging,
  onGenerateVideo,
  onGenerateAudio,
  onUpdateScene,
  onWatchScene,
  onMergeFilm,
  errorBanner,
  onClearError,
}: ScenesBoardProps) {
  const renderedForMode = episode.scenes.filter((s) =>
    Boolean(s.assets[mode].videoFilename)
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#1C2430]/8 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold text-[#1C2430]">
            Sahne Dökümü ve Video Üretimi
          </h2>
          <p className="text-sm text-[#1C2430]/65">
            {episode.title} · {episode.cefrLevel} · {episode.topic} · {renderedForMode.length}/
            {episode.scenes.length} sahne {mode === 'abarti' ? 'Epic' : 'Everyday'} video hazır.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-[#EEECE6] rounded-xl">
            <button
              type="button"
              onClick={() => onModeChange('gercek')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'gercek' ? 'bg-white text-[#1C2430] shadow-sm' : 'text-[#1C2430]/65'
              }`}
            >
              Real Story
            </button>
            <button
              type="button"
              onClick={() => onModeChange('abarti')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === 'abarti'
                  ? 'bg-[#223047] text-[#F2C14E] shadow-sm'
                  : 'text-[#1C2430]/65'
              }`}
            >
              Epic Story
            </button>
          </div>

          <select
            aria-label="Klip süresi"
            value={clipDuration}
            onChange={(e) => onClipDurationChange(Number(e.target.value))}
            className="h-9 rounded-lg border border-[#1C2430]/12 bg-[#F7F6F2] px-2.5 text-xs text-[#1C2430]"
          >
            <option value={6}>6 sn klip</option>
            <option value={8}>8 sn klip</option>
            <option value={10}>10 sn klip</option>
            <option value={12}>12 sn klip</option>
          </select>

          <select
            aria-label="Çözünürlük"
            value={resolution}
            onChange={(e) => onResolutionChange(e.target.value as '720p' | '1080p')}
            className="h-9 rounded-lg border border-[#1C2430]/12 bg-[#F7F6F2] px-2.5 text-xs text-[#1C2430]"
          >
            <option value="720p">720p HD</option>
            <option value="1080p">1080p Full HD</option>
          </select>

          <button
            type="button"
            disabled={renderedForMode.length < 2 || isMerging}
            onClick={onMergeFilm}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#223047] text-white text-xs font-medium hover:bg-[#1C2430] disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            {isMerging ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F2C14E]" />
            ) : (
              <Layers className="w-3.5 h-3.5" />
            )}
            Tek MP4 Birleştir
          </button>
        </div>
      </div>

      {episode.mergedFilmUrl && (
        <div className="bg-[#E6EEF6] border border-[#4A76A8]/25 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#223047]">
              Birleştirilmiş Kısa Film Hazır
            </p>
            <p className="text-xs text-[#223047]/75 mt-0.5">
              Tüm üretilen klipler tek bir MP4 dosyasında birleştirildi.
            </p>
          </div>
          <a
            href={episode.mergedFilmUrl}
            download={episode.mergedFilmFilename || 'abarti_defteri_film.mp4'}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#223047] text-white text-xs font-medium hover:bg-[#1C2430] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Tam Filmi İndir (.mp4)
          </a>
        </div>
      )}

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

      {/* Scene Cards List */}
      <div className="space-y-4">
        {episode.scenes.map((scene, idx) => {
          const expr = EXPRESSION_MAP[scene.expression];
          const asset = scene.assets[mode];
          const key = `${scene.id}:${mode}`;
          const textValue = mode === 'abarti' ? scene.abartiText : scene.gercekText;
          const promptValue =
            mode === 'abarti' ? scene.videoPromptAbarti : scene.videoPromptGercek;

          return (
            <div
              key={scene.id}
              className="bg-white rounded-2xl border border-[#1C2430]/8 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Info + Preview */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={expr.image}
                    alt={expr.label}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover object-top bg-[#DBDADF] shrink-0"
                  />
                  <div>
                    <p className="text-xs text-[#1C2430]/55 tabular-nums">
                      Sahne {idx + 1} · {scene.beat} · {scene.durationSeconds} sn
                    </p>
                    <h3 className="text-base font-semibold text-[#1C2430] leading-snug">
                      {scene.title}
                    </h3>
                  </div>
                </div>

                {asset.videoUrl ? (
                  <video
                    src={asset.videoUrl}
                    controls
                    playsInline
                    className="w-full aspect-video rounded-xl bg-black object-cover"
                  />
                ) : (
                  (() => {
                    const photo = resolveScenePhoto(scene.photoKey, scene.settingTheme);
                    return (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#1C2430]">
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101826]/80 via-transparent to-transparent flex items-end p-3">
                          <p className="text-xs font-medium text-white">
                            {mode === 'abarti' ? scene.abartiBadge : scene.gercekBadge}
                            <span className="opacity-65 font-normal"> · Foto Sahne</span>
                          </p>
                        </div>
                      </div>
                    );
                  })()
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={Boolean(isGeneratingVideo[key])}
                    onClick={() => onGenerateVideo(scene, mode)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#223047] text-white text-xs font-medium hover:bg-[#1C2430] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isGeneratingVideo[key] ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F2C14E]" />
                    ) : (
                      <Film className="w-3.5 h-3.5" />
                    )}
                    {asset.videoUrl ? 'Videoyu Yenile' : 'Video Üret'}
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(isGeneratingAudio[key])}
                    onClick={() => onGenerateAudio(scene, mode)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F7F6F2] text-[#1C2430] text-xs font-medium hover:bg-[#EEECE6] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isGeneratingAudio[key] ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    {asset.audioUrl ? 'Sesi Yenile' : 'EN Ses Üret'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onWatchScene(idx)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#4A76A8] hover:bg-[#E6EEF6] transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    İzle
                  </button>
                </div>
              </div>

              {/* Right Editable Script + Video Prompt */}
              <div className="lg:col-span-8 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#1C2430]/70 mb-1.5">
                    İngilizce Seslendirme Metni ({mode === 'abarti' ? 'Epic Story' : 'Real Story'} · 100% EN)
                  </label>
                  <textarea
                    rows={4}
                    value={textValue}
                    onChange={(e) =>
                      onUpdateScene(
                        scene.id,
                        mode === 'abarti'
                          ? { abartiText: e.target.value }
                          : { gercekText: e.target.value }
                      )
                    }
                    className="w-full rounded-xl border border-[#1C2430]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#1C2430] focus:outline-none focus:ring-2 focus:ring-[#4A76A8] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C2430]/70 mb-1.5">
                    Animasyon Video Komutu (Sol Anlatıcı Ege + Arka Plan Fotoğraf)
                  </label>
                  <textarea
                    rows={3}
                    value={promptValue}
                    onChange={(e) =>
                      onUpdateScene(
                        scene.id,
                        mode === 'abarti'
                          ? { videoPromptAbarti: e.target.value }
                          : { videoPromptGercek: e.target.value }
                      )
                    }
                    className="w-full rounded-xl border border-[#1C2430]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#1C2430]/85 font-mono focus:outline-none focus:ring-2 focus:ring-[#4A76A8] focus:bg-white transition-colors"
                  />
                </div>

                {asset.audioUrl && (
                  <div className="pt-1 flex items-center gap-3">
                    <span className="text-xs text-[#1C2430]/60 shrink-0">Üretilen Ses:</span>
                    <audio controls src={asset.audioUrl} className="h-8 w-full max-w-sm" />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C2430]/55 pt-1 border-t border-[#1C2430]/6">
                  <span>
                    Kamera: {scene.cameraCue} · Ses Efekti: {scene.sfx}
                  </span>
                  {asset.videoUrl && (
                    <a
                      href={asset.videoUrl}
                      download={asset.videoFilename || `${scene.id}_${mode}.mp4`}
                      className="inline-flex items-center gap-1 font-medium text-[#223047] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Klibi İndir
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
