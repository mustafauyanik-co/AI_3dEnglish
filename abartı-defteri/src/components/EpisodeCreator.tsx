import { useState } from 'react';
import { Loader2, PenLine } from 'lucide-react';
import type { CefrLevel, Episode } from '../types';
import { CHARACTER_ASSETS } from '../data/character';

interface EpisodeCreatorProps {
  nextEpisodeNumber: number;
  onEpisodeCreated: (episode: Episode) => void;
}

const IDEAS = [
  'İlk kez bisiklet lastiği şişirirken adım adım tarif etme ve yardımcı fiiller (should / must)',
  'Tren istasyonunda doğru peronu bulmaya çalışırken yol sorma ve saat ifadeleri',
  'Mektup kutusuna kartpostal atarken geçmiş zaman ve seyahat kelimeleri',
  'Sonbaharda parkta kaybolan şemsiyeyi ararken betimleyici sıfatlar ve tahmin cümleleri',
];

export function EpisodeCreator({
  nextEpisodeNumber,
  onEpisodeCreated,
}: EpisodeCreatorProps) {
  const [idea, setIdea] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(6);
  const [cefrLevel, setCefrLevel] = useState<CefrLevel>('A2–B1');
  const [topic, setTopic] = useState('Daily Storytelling & Reactions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (idea.trim().length < 4) {
      setError('Lütfen Ege’nin gününden en az birkaç kelimelik bir an yazın.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-episode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, durationMinutes, cefrLevel, topic }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'İngilizce bölüm senaryosu üretilemedi.');
      }

      const rawEp = data.episode;
      const nowStamp = Date.now();
      const newEpisode: Episode = {
        id: `ep-${nowStamp}`,
        episodeNumber: nextEpisodeNumber,
        title: rawEp.title || 'New English Story',
        logline: rawEp.logline || idea,
        moral: rawEp.moral || 'Every small moment is a chance to speak English with confidence.',
        targetAge: rawEp.targetAge || `${cefrLevel} Learners`,
        cefrLevel: (rawEp.cefrLevel as CefrLevel) || cefrLevel,
        topic: rawEp.topic || topic,
        grammarFocus: rawEp.grammarFocus || 'Everyday Storytelling',
        vocabulary: Array.isArray(rawEp.vocabulary) ? rawEp.vocabulary : [],
        listeningQuestions: Array.isArray(rawEp.listeningQuestions)
          ? rawEp.listeningQuestions.map((q: Record<string, unknown>, qi: number) => ({
              id: `ep${nextEpisodeNumber}-q${qi + 1}-${nowStamp}`,
              question: String(q.question || ''),
              options: Array.isArray(q.options) ? q.options.map(String) : [],
              correctIndex: Number(q.correctIndex) || 0,
              explanation: String(q.explanation || ''),
              sceneIndex: Math.min(6, Math.max(0, Number(q.sceneIndex) || 0)),
            }))
          : [],
        speakingPrompts: Array.isArray(rawEp.speakingPrompts)
          ? rawEp.speakingPrompts.map((sp: Record<string, unknown>, si: number) => ({
              id: `ep${nextEpisodeNumber}-sp${si + 1}-${nowStamp}`,
              phrase: String(sp.phrase || ''),
              focusTip: String(sp.focusTip || ''),
              stressHint: String(sp.stressHint || ''),
              sceneIndex: Math.min(6, Math.max(0, Number(sp.sceneIndex) || 0)),
            }))
          : [],
        createdAt: new Date().toISOString().slice(0, 10),
        scenes: (rawEp.scenes || []).map((s: Record<string, unknown>, idx: number) => ({
          id: `ep${nextEpisodeNumber}-s${idx + 1}-${nowStamp}`,
          title: String(s.title || `Scene ${idx + 1}`),
          beat: String(s.beat || `Part ${idx + 1}`),
          durationSeconds: Number(s.durationSeconds) || 50,
          expression: (s.expression as Episode['scenes'][number]['expression']) || 'mutlu',
          settingTheme: (s.settingTheme as Episode['scenes'][number]['settingTheme']) || 'balcony',
          cameraCue: String(s.cameraCue || 'Slow documentary pan'),
          sfx: String(s.sfx || 'Soft ambient chime'),
          photoKey: typeof s.photoKey === 'string' ? s.photoKey : undefined,
          photoCaption: typeof s.photoCaption === 'string' ? s.photoCaption : undefined,
          narratorPose: (s.narratorPose as Episode['scenes'][number]['narratorPose']) || 'explain',
          gercekText: String(s.gercekText || ''),
          abartiText: String(s.abartiText || ''),
          gercekBadge: String(s.gercekBadge || 'Everyday moment'),
          abartiBadge: String(s.abartiBadge || 'Vivid version'),
          videoPromptGercek: String(s.videoPromptGercek || ''),
          videoPromptAbarti: String(s.videoPromptAbarti || ''),
          assets: { gercek: {}, abarti: {} },
        })),
      };

      onEpisodeCreated(newEpisode);
      setIdea('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bölüm oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-7 bg-white rounded-2xl border border-[#1C2430]/8 p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#4A76A8]">
            Episode {nextEpisodeNumber} · English Lesson Studio
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#1C2430]">
            Yeni 5–7 Dakikalık İngilizce Bölüm Üret
          </h2>
          <p className="text-sm text-[#1C2430]/70 leading-relaxed max-w-[60ch]">
            Ege’nin o gün yaşadığı herhangi bir olayı Türkçe veya İngilizce yazın. Yapay zekâ,
            boşluksuz akan <strong>%100 İngilizce</strong> 7 sahnelik anlatım, Listening soruları,
            Speaking shadowing cümleleri ve A2–B1 kelime kartlarını otomatik hazırlasın.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div>
            <label htmlFor="episode-idea" className="block text-sm font-medium text-[#1C2430] mb-2">
              Ege’nin Bugünkü Olayı
            </label>
            <textarea
              id="episode-idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              rows={3}
              placeholder="Örneğin: Çorap çekmecesinde eşini bulamadığı tek çorabı ararken evi dedektif gibi dolaşması…"
              className="w-full rounded-xl border border-[#1C2430]/15 bg-[#F7F6F2] px-4 py-3 text-sm text-[#1C2430] placeholder:text-[#1C2430]/40 focus:outline-none focus:ring-2 focus:ring-[#4A76A8] focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ep-duration" className="block text-xs font-medium text-[#1C2430]/70 mb-1.5">
                Video Süresi
              </label>
              <select
                id="ep-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full h-11 rounded-xl border border-[#1C2430]/15 bg-[#F7F6F2] px-3 text-sm text-[#1C2430] focus:outline-none focus:ring-2 focus:ring-[#4A76A8]"
              >
                <option value={5}>5 Dakika</option>
                <option value={6}>6 Dakika (Önerilen)</option>
                <option value={7}>7 Dakika</option>
              </select>
            </div>

            <div>
              <label htmlFor="ep-cefr" className="block text-xs font-medium text-[#1C2430]/70 mb-1.5">
                İngilizce Seviyesi
              </label>
              <select
                id="ep-cefr"
                value={cefrLevel}
                onChange={(e) => setCefrLevel(e.target.value as CefrLevel)}
                className="w-full h-11 rounded-xl border border-[#1C2430]/15 bg-[#F7F6F2] px-3 text-sm text-[#1C2430] focus:outline-none focus:ring-2 focus:ring-[#4A76A8]"
              >
                <option value="A2">A2 (Elementary)</option>
                <option value="A2–B1">A2–B1 (Önerilen)</option>
                <option value="B1">B1 (Intermediate)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ep-topic" className="block text-xs font-medium text-[#1C2430]/70 mb-1.5">
                Öğretim Odağı
              </label>
              <select
                id="ep-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#1C2430]/15 bg-[#F7F6F2] px-3 text-sm text-[#1C2430] focus:outline-none focus:ring-2 focus:ring-[#4A76A8]"
              >
                <option value="Weather, Time & Small Talk">Weather, Time & Small Talk</option>
                <option value="Prepositions & Problem Solving">Prepositions & Problem Solving</option>
                <option value="Shopping, Quantities & Ordering">Shopping, Quantities & Ordering</option>
                <option value="Travel Directions & Daily Routines">Travel Directions & Routines</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#223047] text-white text-sm font-medium hover:bg-[#1C2430] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating 100% English Lesson…
              </>
            ) : (
              <>
                <PenLine className="w-4 h-4" />
                5–7 Dk İngilizce Bölüm Oluştur
              </>
            )}
          </button>
        </form>
      </div>

      <div className="lg:col-span-5 bg-white rounded-2xl border border-[#1C2430]/8 p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#1C2430]">Günlük An İlhamları</h3>
          <p className="text-xs text-[#1C2430]/60">
            Tıklayıp Ege’nin yeni İngilizce dersine dönüştürün.
          </p>
          <div className="space-y-2">
            {IDEAS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setIdea(sample)}
                className="w-full text-left px-4 py-3 rounded-xl bg-[#F7F6F2] hover:bg-[#EEECE6] text-sm text-[#1C2430]/85 leading-snug transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-[#1C2430]/8 flex items-center gap-4">
          <div className="w-16 aspect-[248/550] rounded-lg overflow-hidden bg-[#ECE8E2] shrink-0">
            <img
              src={CHARACTER_ASSETS.hero8yo}
              alt="Ege 8 yaş"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <p className="text-xs text-[#1C2430]/70 leading-relaxed">
            Ege her bölümde videonun sol tarafında sakin ve ifadeli bir anlatıcı olarak durur;
            koşmadan veya savaşmadan arka plandaki gerçekçi fotoğraflarla yaşadıklarını 7
            kesintisiz sahnede %100 İngilizce anlatır.
          </p>
        </div>
      </div>
    </div>
  );
}
