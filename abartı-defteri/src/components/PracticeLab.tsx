import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { Episode } from '../types';

interface PracticeLabProps {
  episode: Episode;
  onJumpToScene: (sceneIndex: number) => void;
  compact?: boolean;
}

interface SpeechRecognitionResultLike {
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function speakEnglish(text: string, rate = 0.96) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'en-US';
  utt.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const enVoice =
    voices.find((v) => v.lang === 'en-US' && !v.name.toLowerCase().includes('bad')) ||
    voices.find((v) => v.lang.startsWith('en'));
  if (enVoice) utt.voice = enVoice;
  window.speechSynthesis.speak(utt);
}

interface AttemptResult {
  transcript: string;
  matchPercent: number;
  matchedWords: Set<string>;
}

const PROGRESS_KEY = 'ege_english_practice_v1';

export function PracticeLab({ episode, onJumpToScene, compact = false }: PracticeLabProps) {
  const [subTab, setSubTab] = useState<'speaking' | 'listening' | 'vocab'>('speaking');
  const [listenRate, setListenRate] = useState<number>(0.95);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [listeningPromptId, setListeningPromptId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Record<string, AttemptResult>>({});
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const hasSpeechRec = Boolean(getSpeechRecognition());

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(practicedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [practicedIds]);

  // Reset local quiz state when switching episodes
  useEffect(() => {
    setSelectedAnswers({});
    setSpeechError(null);
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
      recRef.current = null;
    }
    setListeningPromptId(null);
  }, [episode.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recRef.current) {
        try {
          recRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const startSpeakingCheck = (promptId: string, targetPhrase: string) => {
    setSpeechError(null);
    const Ctor = getSpeechRecognition();
    if (!Ctor) {
      setSpeechError(
        'Tarayıcınız canlı mikrofon değerlendirmesini desteklemiyor. Chrome veya Edge ile açıp tekrar deneyebilirsiniz.'
      );
      return;
    }

    if (listeningPromptId === promptId && recRef.current) {
      recRef.current.stop();
      setListeningPromptId(null);
      return;
    }

    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
    }

    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recRef.current = rec;
    setListeningPromptId(promptId);

    rec.onresult = (event) => {
      const first = event.results?.[0]?.[0]?.transcript || '';
      const targetWords = normalizeWords(targetPhrase);
      const spokenSet = new Set(normalizeWords(first));
      const matched = new Set<string>();
      let hit = 0;
      for (const w of targetWords) {
        if (spokenSet.has(w)) {
          hit += 1;
          matched.add(w);
        }
      }
      const pct = targetWords.length > 0 ? Math.round((hit / targetWords.length) * 100) : 0;

      setAttempts((prev) => ({
        ...prev,
        [promptId]: {
          transcript: first,
          matchPercent: pct,
          matchedWords: matched,
        },
      }));
      if (pct >= 60) {
        setPracticedIds((prev) => ({ ...prev, [promptId]: true }));
      }
      setListeningPromptId(null);
    };

    rec.onerror = (ev) => {
      setListeningPromptId(null);
      if (ev.error === 'not-allowed') {
        setSpeechError('Mikrofon izni verilmedi. Lütfen tarayıcı ayarlarından mikrofona izin verin.');
      } else {
        setSpeechError('Ses algılanamadı. Mikrofona biraz daha net ve yakından konuşmayı deneyin.');
      }
    };

    rec.onend = () => {
      setListeningPromptId(null);
    };

    try {
      rec.start();
    } catch {
      setListeningPromptId(null);
      setSpeechError('Mikrofon başlatılamadı. Lütfen tekrar deneyin.');
    }
  };

  const correctCount = episode.listeningQuestions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const answeredCount = episode.listeningQuestions.filter(
    (q) => typeof selectedAnswers[q.id] === 'number'
  ).length;
  const completedSpeakingCount = episode.speakingPrompts.filter(
    (sp) => Boolean(practicedIds[sp.id])
  ).length;

  return (
    <div className={compact ? 'space-y-5' : 'space-y-6'}>
      {/* Header & Grammar Context */}
      <div className="bg-white rounded-2xl border border-[#1C2430]/8 p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#1C2430]/60">
              <span>{episode.cefrLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{episode.topic}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Speaking {completedSpeakingCount}/{episode.speakingPrompts.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Listening {correctCount}/{episode.listeningQuestions.length}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#1C2430]">
              {compact ? 'Speaking & Listening Lab' : `Practice Lab — ${episode.title}`}
            </h2>
            <p className="text-xs sm:text-sm text-[#1C2430]/70">
              <strong className="font-medium text-[#223047]">Grammar Focus:</strong>{' '}
              {episode.grammarFocus}
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#EEECE6] rounded-xl shrink-0"
            role="tablist"
            aria-label="Practice sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'speaking'}
              onClick={() => setSubTab('speaking')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                subTab === 'speaking'
                  ? 'bg-[#223047] text-[#F2C14E] shadow-sm'
                  : 'text-[#1C2430]/70 hover:text-[#1C2430]'
              }`}
            >
              Speaking ({episode.speakingPrompts.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'listening'}
              onClick={() => setSubTab('listening')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                subTab === 'listening'
                  ? 'bg-[#223047] text-[#F2C14E] shadow-sm'
                  : 'text-[#1C2430]/70 hover:text-[#1C2430]'
              }`}
            >
              Listening ({episode.listeningQuestions.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'vocab'}
              onClick={() => setSubTab('vocab')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                subTab === 'vocab'
                  ? 'bg-[#223047] text-[#F2C14E] shadow-sm'
                  : 'text-[#1C2430]/70 hover:text-[#1C2430]'
              }`}
            >
              Vocabulary ({episode.vocabulary.length})
            </button>
          </div>
        </div>

        {/* SPEAKING TAB */}
        {subTab === 'speaking' && (
          <div className="space-y-4 pt-2 border-t border-[#1C2430]/8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#1C2430]/65">
                Her cümleyi önce dinleyin, sonra mikrofona basıp yüksek sesle tekrar edin.
              </p>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[#1C2430]/55">Dinleme hızı:</span>
                {[
                  { label: '0.75x Yavaş', value: 0.75 },
                  { label: '0.95x Doğal', value: 0.95 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setListenRate(opt.value)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors whitespace-nowrap ${
                      listenRate === opt.value
                        ? 'bg-[#E6EEF6] text-[#223047]'
                        : 'text-[#1C2430]/60 hover:bg-[#F7F6F2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {speechError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                {speechError}
              </div>
            )}

            {!hasSpeechRec && (
              <div className="rounded-xl border border-[#4A76A8]/20 bg-[#E6EEF6]/60 px-4 py-2.5 text-xs text-[#223047]">
                Not: Canlı mikrofon kontrolü Chrome/Edge tarayıcılarında çalışır; yine de tüm cümleleri
                yavaş veya doğal hızda dinleyip sesli tekrar edebilirsiniz.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {episode.speakingPrompts.map((sp, i) => {
                const isListening = listeningPromptId === sp.id;
                const result = attempts[sp.id];
                const done = Boolean(practicedIds[sp.id]);
                const targetTokens = sp.phrase.split(/\s+/);

                return (
                  <div
                    key={sp.id}
                    className="rounded-xl border border-[#1C2430]/10 bg-[#FAF9F6] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#1C2430]/55">
                        <span className="font-mono tabular-nums">Line 0{i + 1}</span>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Practiced
                          </span>
                        )}
                      </div>

                      <p className="text-[15px] font-medium text-[#1C2430] leading-snug">
                        {result ? (
                          targetTokens.map((tok, ti) => {
                            const clean = tok.toLowerCase().replace(/[^a-z0-9']/g, '');
                            const hit = result.matchedWords.has(clean);
                            return (
                              <span
                                key={`${tok}-${ti}`}
                                className={
                                  hit
                                    ? 'text-emerald-700 font-semibold mr-1 inline-block'
                                    : 'text-amber-700 underline decoration-amber-400 mr-1 inline-block'
                                }
                              >
                                {tok}
                              </span>
                            );
                          })
                        ) : (
                          `“${sp.phrase}”`
                        )}
                      </p>

                      <p className="text-[11px] font-mono text-[#4A76A8] leading-relaxed">
                        {sp.stressHint}
                      </p>
                      <p className="text-xs text-[#1C2430]/65 leading-relaxed">{sp.focusTip}</p>

                      {result && (
                        <div className="pt-2 border-t border-[#1C2430]/8 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#1C2430]/60">Algılanan konuşma:</span>
                            <span
                              className={`font-semibold tabular-nums ${
                                result.matchPercent >= 75
                                  ? 'text-emerald-700'
                                  : result.matchPercent >= 50
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              %{result.matchPercent} eşleşme
                            </span>
                          </div>
                          <p className="text-xs italic text-[#1C2430]/80">“{result.transcript}”</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => speakEnglish(sp.phrase, listenRate)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#1C2430]/12 text-xs font-medium text-[#1C2430] hover:bg-[#EEECE6] transition-colors whitespace-nowrap"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </button>

                      <button
                        type="button"
                        onClick={() => startSpeakingCheck(sp.id, sp.phrase)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          isListening
                            ? 'bg-rose-600 text-white'
                            : 'bg-[#223047] text-white hover:bg-[#1C2430]'
                        }`}
                      >
                        {isListening ? (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            Listening… (Durdur)
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            Speak & Check
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onJumpToScene(sp.sceneIndex)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4A76A8] hover:bg-[#E6EEF6] transition-colors whitespace-nowrap ml-auto"
                      >
                        <Play className="w-3 h-3" />
                        Scene {sp.sceneIndex + 1}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LISTENING QUIZ TAB */}
        {subTab === 'listening' && (
          <div className="space-y-4 pt-2 border-t border-[#1C2430]/8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#1C2430]/65">
                Videodaki hikâyeyi dinledikten sonra soruları yanıtlayın; isterseniz ilgili sahneye
                dönüp tekrar dinleyebilirsiniz.
              </p>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#223047] tabular-nums">
                  Score: {correctCount}/{episode.listeningQuestions.length}
                </span>
                {answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedAnswers({})}
                    className="inline-flex items-center gap-1 text-xs text-[#1C2430]/60 hover:text-[#1C2430]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {episode.listeningQuestions.map((q, qi) => {
                const chosen = selectedAnswers[q.id];
                const isAnswered = typeof chosen === 'number';
                const isCorrect = chosen === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#1C2430]/10 bg-[#FAF9F6] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[#1C2430]">
                        {qi + 1}. {q.question}
                      </p>
                      <button
                        type="button"
                        onClick={() => onJumpToScene(q.sceneIndex)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#1C2430]/10 text-[11px] font-medium text-[#4A76A8] hover:bg-[#E6EEF6] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Headphones className="w-3 h-3" />
                        Replay Scene {q.sceneIndex + 1}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => {
                        const selected = chosen === oi;
                        const rightOption = oi === q.correctIndex;
                        let styleClass =
                          'bg-white border-[#1C2430]/12 text-[#1C2430]/85 hover:bg-[#EEECE6]';
                        if (isAnswered) {
                          if (rightOption) {
                            styleClass =
                              'bg-emerald-50 border-emerald-400 text-emerald-900 font-medium';
                          } else if (selected && !rightOption) {
                            styleClass = 'bg-rose-50 border-rose-300 text-rose-800';
                          } else {
                            styleClass = 'bg-white/60 border-[#1C2430]/8 text-[#1C2430]/50';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: oi }))
                            }
                            className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${styleClass}`}
                          >
                            <span>{opt}</span>
                            {isAnswered && rightOption && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {isAnswered && selected && !rightOption && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <p
                        className={`text-xs leading-relaxed ${
                          isCorrect ? 'text-emerald-800' : 'text-[#1C2430]/75'
                        }`}
                      >
                        <strong>{isCorrect ? 'Great listening!' : 'Tip:'}</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VOCABULARY TAB */}
        {subTab === 'vocab' && (
          <div className="space-y-4 pt-2 border-t border-[#1C2430]/8">
            <p className="text-xs text-[#1C2430]/65">
              Bölümdeki günlük olaydan çıkan A2–B1 anahtar kelimeler ve deyimler. Dinlemek için
              hoparlör simgesine basın.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {episode.vocabulary.map((v) => (
                <div
                  key={v.term}
                  className="rounded-xl border border-[#1C2430]/10 bg-[#FAF9F6] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base font-semibold text-[#223047]">{v.term}</p>
                        <p className="text-[11px] text-[#1C2430]/55">{v.partOfSpeech}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakEnglish(`${v.term}. ${v.example}`, listenRate)}
                        aria-label={`Pronounce ${v.term}`}
                        className="w-8 h-8 rounded-lg bg-white border border-[#1C2430]/10 flex items-center justify-center text-[#4A76A8] hover:bg-[#E6EEF6] shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#1C2430]/80 leading-relaxed">{v.definition}</p>
                  </div>
                  <p className="text-xs italic text-[#1C2430]/65 pt-2 border-t border-[#1C2430]/6">
                    “{v.example}”
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
