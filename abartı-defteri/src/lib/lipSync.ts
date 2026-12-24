export type SpeechCue =
  | 'neutral'
  | 'point'
  | 'count'
  | 'question'
  | 'surprise'
  | 'think'
  | 'wave'
  | 'listen'
  | 'happy';

export interface LipSyncSample {
  open: number; // 0..1 vertical jaw openness
  round: number; // 0..1 rounded o/u vs wide a/e/i
  active: boolean;
  energy: number; // 0..1 smooth speech emphasis energy
  cue: SpeechCue; // semantic presenter cue inferred from spoken words/punctuation
  wordIndex: number; // increments as each word is spoken
  charIndex: number; // exact character index inside current spoken script for subtitle sync!
  paused: boolean; // brief pause between sentences or silence
}

const ROUND_VOWELS = new Set(['o', 'ö', 'u', 'ü', 'w', 'O', 'Ö', 'U', 'Ü', 'W']);
const WIDE_VOWELS = new Set(['e', 'i', 'ı', 'y', 'E', 'İ', 'I', 'Y']);
const OPEN_VOWELS = new Set(['a', 'A']);

const POINT_WORDS = new Set([
  'photo',
  'photograph',
  'picture',
  'screen',
  'slide',
]);
const COUNT_WORDS = new Set([
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'one',
  'two',
  'three',
  'four',
  'five',
  'number',
  'count',
  'list',
  'step',
  'rule',
]);
const QUESTION_WORDS = new Set([
  'why',
  'what',
  'where',
  'when',
  'how',
  'who',
  'which',
  'guess',
  'wonder',
  'ever',
]);
const SURPRISE_WORDS = new Set([
  'wow',
  'whoa',
  'suddenly',
  'surprise',
  'surprising',
  'froze',
  'freeze',
  'oops',
  'vanished',
  'shock',
  'wild',
  'wildest',
  'dropped',
  'poured',
  'soaked',
  'dramatic',
  'nope',
  'zero',
]);
const THINK_WORDS = new Set([
  'remember',
  'think',
  'thought',
  'realize',
  'realized',
  'should',
  'maybe',
  'clue',
  'grammar',
  'means',
  'difference',
  'instead',
  'actually',
  'carefully',
  'retrace',
  'countable',
  'uncountable',
]);
const WAVE_WORDS = new Set([
  'hey',
  'hello',
  'welcome',
  'goodbye',
  'bye',
  'thanks',
  'morning',
  'everyone',
  'friends',
  'explorers',
  'travelers',
]);
const LISTEN_WORDS = new Set([
  'listen',
  'listening',
  'hear',
  'heard',
  'sound',
  'quiz',
  'repeat',
  'shadow',
  'voice',
  'ears',
  'say',
]);
const HAPPY_WORDS = new Set([
  'awesome',
  'brilliant',
  'great',
  'happy',
  'smile',
  'smiled',
  'love',
  'fantastic',
  'bravo',
  'amazing',
  'fun',
  'funny',
  'laugh',
  'laughed',
  'cheers',
  'cheered',
  'sweet',
  'delicious',
  'golden',
  'nailed',
  'superstar',
  'spot-on',
]);

function inferCueFromWord(wordRaw: string, sentenceSnippet: string): SpeechCue {
  const clean = wordRaw.toLowerCase().replace(/[^a-z'-]/g, '');
  if (!clean) return 'neutral';

  if (POINT_WORDS.has(clean)) return 'point';
  if (COUNT_WORDS.has(clean)) return 'count';
  if (SURPRISE_WORDS.has(clean)) return 'surprise';
  if (WAVE_WORDS.has(clean)) return 'wave';
  if (LISTEN_WORDS.has(clean)) return 'listen';
  if (THINK_WORDS.has(clean)) return 'think';
  if (HAPPY_WORDS.has(clean)) return 'happy';
  if (QUESTION_WORDS.has(clean) || sentenceSnippet.includes('?')) return 'question';
  if (sentenceSnippet.includes('!')) return 'happy';
  return 'neutral';
}

function extractSentenceAround(text: string, charIndex: number): string {
  const safeIdx = Math.max(0, Math.min(text.length - 1, charIndex));
  let start = safeIdx;
  while (start > 0 && !/[.!?]/.test(text[start - 1])) start -= 1;
  let end = safeIdx;
  while (end < text.length && !/[.!?]/.test(text[end])) end += 1;
  return text.slice(start, Math.min(text.length, end + 1));
}

function buildVowelShapes(word: string): { open: number; round: number }[] {
  const chars = Array.from(word);
  const vowelShapes: { open: number; round: number }[] = [];
  for (const ch of chars) {
    if (ROUND_VOWELS.has(ch)) {
      vowelShapes.push({ open: 0.64, round: 0.85 });
    } else if (OPEN_VOWELS.has(ch)) {
      vowelShapes.push({ open: 0.94, round: 0.16 });
    } else if (WIDE_VOWELS.has(ch)) {
      vowelShapes.push({ open: 0.48, round: 0.08 });
    }
  }
  if (vowelShapes.length === 0) {
    vowelShapes.push({ open: 0.36, round: 0.24 });
  }
  return vowelShapes;
}

interface ParsedWord {
  word: string;
  start: number;
}

class LipSyncEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceMap = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private audioEl: HTMLAudioElement | null = null;

  // SpeechSynthesis syllable & semantic cue tracking
  private speechActive = false;
  private syllableEvents: { time: number; open: number; round: number }[] = [];
  private speechEndTime = 0;
  private lastBoundaryTime = 0;
  private currentCue: SpeechCue = 'neutral';
  private cueExpireTime = 0;
  private wordIndex = 0;
  private activeCharIndex = 0;
  private lastEnergy = 0;
  private audioPeakLock = false;

  // Fallback cursor for browsers where SpeechSynthesis.onboundary is sparse or unsupported
  private scriptText = '';
  private scriptWords: ParsedWord[] = [];
  private scriptStartTime = 0;
  private speechRate = 1;
  private lastCursorWordIdx = -1;

  attachAudioElement(el: HTMLAudioElement | null) {
    this.audioEl = el;
    if (!el || typeof window === 'undefined') return;
    try {
      if (!this.audioCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.audioCtx = new AudioCtx();
      }
      if (!this.analyser) {
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.55;
        this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      }

      let src = this.sourceMap.get(el);
      if (!src) {
        src = this.audioCtx.createMediaElementSource(el);
        src.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);
        this.sourceMap.set(el, src);
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
    } catch {
      // Ignore if browser blocks MediaElementSource re-attachment
    }
  }

  startSpeech(fullText = '', rate = 1) {
    const now = performance.now();
    this.speechActive = true;
    this.syllableEvents = [];
    this.speechEndTime = now + 70000;
    this.lastBoundaryTime = 0;
    this.scriptText = fullText;
    this.speechRate = Math.max(0.65, rate);
    this.scriptStartTime = now;
    this.lastCursorWordIdx = -1;
    this.activeCharIndex = 0;
    this.currentCue = 'neutral';
    this.cueExpireTime = now + 1200;

    // Parse word positions once for crisp fallback word-tracking
    const words: ParsedWord[] = [];
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(fullText)) !== null) {
      words.push({ word: m[0], start: m.index });
    }
    this.scriptWords = words;
  }

  stopSpeech() {
    this.speechActive = false;
    this.syllableEvents = [];
    this.speechEndTime = 0;
    this.lastBoundaryTime = 0;
    this.scriptText = '';
    this.scriptWords = [];
    this.lastCursorWordIdx = -1;
    this.activeCharIndex = 0;
    this.currentCue = 'neutral';
    this.cueExpireTime = 0;
    this.lastEnergy = 0;
  }

  // Triggered on every real word boundary from SpeechSynthesisUtterance.onboundary
  onSpeechWord(text: string, charIndex: number, rate = 1) {
    const now = performance.now();
    this.speechActive = true;
    this.lastBoundaryTime = now;
    this.speechRate = Math.max(0.65, rate);
    this.activeCharIndex = Math.max(0, charIndex);

    const rest = text.slice(Math.max(0, charIndex));
    const match = rest.match(/^\S+/);
    const word = match ? match[0] : '';
    const sentence = extractSentenceAround(text, charIndex);

    this.wordIndex += 1;
    this.activeCharIndex = Math.max(this.activeCharIndex, Math.max(0, charIndex));
    const inferred = inferCueFromWord(word, sentence);
    // Cool, composed speaker pacing: hold each subtle cue calmly (~3.6s) without frantic twitching!
    if (inferred !== 'neutral' && now > this.cueExpireTime - 600) {
      this.currentCue = inferred;
      this.cueExpireTime = now + Math.round(3600 / this.speechRate);
    } else if (now > this.cueExpireTime) {
      this.currentCue = 'neutral';
    }

    const vowelShapes = buildVowelShapes(word);
    const stepMs = Math.max(68, Math.round(122 / this.speechRate));
    this.syllableEvents = [];
    vowelShapes.forEach((shape, idx) => {
      const startT = now + idx * stepMs;
      this.syllableEvents.push({ time: startT, open: shape.open, round: shape.round });
      this.syllableEvents.push({ time: startT + stepMs * 0.7, open: 0.1, round: 0.16 });
    });

    // Respect natural slight pause at sentence punctuation
    const endsSentence = /[.!?]["”]?$/.test(word);
    this.speechEndTime = now + vowelShapes.length * stepMs + (endsSentence ? 120 : 280);
  }

  private advanceFallbackCursor(now: number) {
    if (this.scriptWords.length === 0) return;
    const wordsPerSec = 2.38 * this.speechRate;
    const elapsedSec = (now - this.scriptStartTime) / 1000;
    const estIdx = Math.min(this.scriptWords.length - 1, Math.floor(elapsedSec * wordsPerSec));
    if (estIdx > this.lastCursorWordIdx) {
      this.lastCursorWordIdx = estIdx;
      const item = this.scriptWords[estIdx];
      if (!item) return;
      this.activeCharIndex = Math.max(this.activeCharIndex, item.start);
      const sentence = extractSentenceAround(this.scriptText, item.start);
      this.wordIndex += 1;
      const inferred = inferCueFromWord(item.word, sentence);
      if (inferred !== 'neutral' && now > this.cueExpireTime - 600) {
        this.currentCue = inferred;
        this.cueExpireTime = now + Math.round(3400 / this.speechRate);
      } else if (now > this.cueExpireTime) {
        this.currentCue = 'neutral';
      }

      const vowelShapes = buildVowelShapes(item.word);
      const stepMs = Math.max(68, Math.round(118 / this.speechRate));
      this.syllableEvents = [];
      vowelShapes.forEach((shape, idx) => {
        const startT = now + idx * stepMs;
        this.syllableEvents.push({ time: startT, open: shape.open, round: shape.round });
        this.syllableEvents.push({ time: startT + stepMs * 0.7, open: 0.12, round: 0.18 });
      });
      this.speechEndTime = now + vowelShapes.length * stepMs + 320;
    }
  }

  sample(): LipSyncSample {
    const now = performance.now();

    // Priority 1: Real Web Audio Analyser reading generated WAV audio waveform!
    if (
      this.audioEl &&
      !this.audioEl.paused &&
      !this.audioEl.ended &&
      !this.audioEl.muted &&
      this.analyser &&
      this.freqData
    ) {
      this.analyser.getByteFrequencyData(this.freqData);
      const len = this.freqData.length;
      let lowSum = 0;
      let midSum = 0;
      let highSum = 0;

      for (let i = 0; i < len; i++) {
        const v = this.freqData[i] / 255;
        if (i < 12) lowSum += v;
        else if (i < 34) midSum += v;
        else if (i < 68) highSum += v;
      }

      const lowAvg = lowSum / 12;
      const midAvg = midSum / 22;
      const highAvg = highSum / 34;
      const energy = Math.min(1, lowAvg * 0.45 + midAvg * 0.45 + highAvg * 0.1);

      // Keep activeCharIndex tightly synced to WAV playback progress!
      if (this.audioEl.duration > 0 && this.scriptText.length > 0) {
        const ratio = Math.min(0.999, Math.max(0, this.audioEl.currentTime / this.audioEl.duration));
        this.activeCharIndex = Math.floor(ratio * this.scriptText.length);
      }

      if (energy < 0.045) {
        this.lastEnergy *= 0.75;
        return {
          open: 0,
          round: 0,
          active: false,
          energy: this.lastEnergy,
          cue: now < this.cueExpireTime ? this.currentCue : 'neutral',
          wordIndex: this.wordIndex,
          charIndex: this.activeCharIndex,
          paused: true,
        };
      }

      const open = Math.min(1, Math.max(0, (energy - 0.04) * 3.1));
      const round = Math.min(1, Math.max(0, (lowAvg - highAvg * 1.15) * 1.8));
      this.lastEnergy = this.lastEnergy * 0.55 + open * 0.45;

      if (open > 0.52 && !this.audioPeakLock) {
        this.audioPeakLock = true;
        this.wordIndex += 1;
        if (this.scriptWords.length > 0 && this.audioEl.duration > 0) {
          const ratio = Math.min(0.99, this.audioEl.currentTime / this.audioEl.duration);
          const item = this.scriptWords[Math.floor(ratio * this.scriptWords.length)];
          if (item) {
            const inferred = inferCueFromWord(
              item.word,
              extractSentenceAround(this.scriptText, item.start)
            );
            if (inferred !== 'neutral' && now > this.cueExpireTime - 600) {
              this.currentCue = inferred;
              this.cueExpireTime = now + 3400;
            }
          }
        }
      } else if (open < 0.24) {
        this.audioPeakLock = false;
      }

      return {
        open,
        round,
        active: true,
        energy: this.lastEnergy,
        cue: now < this.cueExpireTime ? this.currentCue : 'neutral',
        wordIndex: this.wordIndex,
        charIndex: this.activeCharIndex,
        paused: false,
      };
    }

    // Priority 2: Real SpeechSynthesis word-boundary + calibrated cursor fallback
    if (this.speechActive) {
      // Only fall back to time-estimated cursor when browser hasn't fired onboundary recently
      if (now - this.lastBoundaryTime > 850 && this.scriptWords.length > 0) {
        this.advanceFallbackCursor(now);
      }

      if (now > this.speechEndTime) {
        this.lastEnergy *= 0.8;
        return {
          open: 0,
          round: 0,
          active: false,
          energy: this.lastEnergy,
          cue: now < this.cueExpireTime ? this.currentCue : 'neutral',
          wordIndex: this.wordIndex,
          charIndex: this.activeCharIndex,
          paused: true,
        };
      }

      let cur = { open: 0, round: 0 };
      for (const ev of this.syllableEvents) {
        if (now >= ev.time) {
          cur = { open: ev.open, round: ev.round };
        }
      }
      this.lastEnergy = this.lastEnergy * 0.55 + cur.open * 0.45;
      return {
        open: cur.open,
        round: cur.round,
        active: cur.open > 0.05,
        energy: this.lastEnergy,
        cue: now < this.cueExpireTime ? this.currentCue : 'neutral',
        wordIndex: this.wordIndex,
        charIndex: this.activeCharIndex,
        paused: cur.open <= 0.08,
      };
    }

    // Idle silence
    this.lastEnergy *= 0.72;
    return {
      open: 0,
      round: 0,
      active: false,
      energy: this.lastEnergy,
      cue: 'neutral',
      wordIndex: this.wordIndex,
      charIndex: this.activeCharIndex,
      paused: true,
    };
  }

  getActiveCharIndex(): number {
    return this.activeCharIndex;
  }

  // Seed script words for WAV audio semantic cue alignment too
  setScriptForAudio(fullText: string) {
    this.scriptText = fullText;
    const words: ParsedWord[] = [];
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(fullText)) !== null) {
      words.push({ word: m[0], start: m.index });
    }
    this.scriptWords = words;
  }
}

export const lipSyncEngine = new LipSyncEngine();
