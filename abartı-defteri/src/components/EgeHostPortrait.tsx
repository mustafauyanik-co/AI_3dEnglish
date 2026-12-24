import { useEffect, useRef, useState } from 'react';
import type { ExpressionKey, StoryMode } from '../types';
import { lipSyncEngine } from '../lib/lipSync';
import type { CharacterAction } from './RiggedCharacter';
import type { CppStyleRecipe } from '../data/cppStyles';

interface EgeHostPortraitProps {
  expression: ExpressionKey;
  action: CharacterAction;
  mode: StoryMode;
  isPlaying: boolean;
  cppStyle: CppStyleRecipe;
  glanceRight?: boolean;
  autoActFromSpeech?: boolean;
}

type HostFrameKey =
  | 'base'
  | 'blink'
  | 'mutlu'
  | 'saskin'
  | 'uzgun'
  | 'neseli'
  | 'kizgin'
  | 'dusunen'
  | 'wave';

const HOST_FRAMES: { key: HostFrameKey; src: string }[] = [
  { key: 'base', src: '/assets/host/base.png' },
  { key: 'blink', src: '/assets/host/blink.png' },
  { key: 'mutlu', src: '/assets/host/mutlu.png' },
  { key: 'saskin', src: '/assets/host/saskin.png' },
  { key: 'uzgun', src: '/assets/host/uzgun.png' },
  { key: 'neseli', src: '/assets/host/neseli.png' },
  { key: 'kizgin', src: '/assets/host/kizgin.png' },
  { key: 'dusunen', src: '/assets/host/dusunen.png' },
  { key: 'wave', src: '/assets/host/wave.png' },
];

// Gentle, natural photographic color matching (NO neon rim glow or shiny plastic highlights!)
function getHostFilter(styleId: string): string {
  switch (styleId) {
    case 'cpp-503':
      return 'brightness(0.95) contrast(1.04) saturate(0.92)';
    case 'cpp-315':
      return 'brightness(0.99) contrast(1.03) saturate(1.05) sepia(0.08)';
    case 'cpp-12':
      return 'brightness(1.01) contrast(0.99) saturate(0.94)';
    case 'cpp-404':
      return 'brightness(0.98) contrast(1.04) saturate(1.04) sepia(0.09)';
    case 'cpp-1':
      return 'brightness(0.97) contrast(1.03) saturate(0.98) sepia(0.05)';
    default:
      return 'none';
  }
}

export function EgeHostPortrait({
  expression,
  action,
  mode,
  isPlaying,
  cppStyle,
  glanceRight = false,
  autoActFromSpeech = true,
}: EgeHostPortraitProps) {
  const [activeFrame, setActiveFrame] = useState<HostFrameKey>('base');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const propsRef = useRef({
    expression,
    action,
    mode,
    isPlaying,
    glanceRight,
    autoActFromSpeech,
  });
  propsRef.current = {
    expression,
    action,
    mode,
    isPlaying,
    glanceRight,
    autoActFromSpeech,
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let blinkTimer = 2.4;
    let blinkDur = 0;
    let lastFrame: HostFrameKey = 'base';
    let smoothOpen = 0;
    let smoothEnergy = 0;
    let smoothTilt = 0;
    let smoothShiftX = 0;
    let smoothShiftY = 0;
    let smoothScaleY = 1;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const p = propsRef.current;
      const lip = lipSyncEngine.sample();
      const isSpeaking = p.isPlaying && lip.active && !lip.paused;
      const speechOpen = isSpeaking ? lip.open : 0;
      const emphasis = isSpeaking ? lip.energy : 0;

      // Smooth speech dynamics for natural calm presenter movement (zero jumpiness!)
      const k = Math.min(1, dt * 11);
      smoothOpen += (speechOpen - smoothOpen) * k;
      smoothEnergy += ((isSpeaking ? 0.4 + 0.6 * lip.energy : 0) - smoothEnergy) * Math.min(1, dt * 6);

      // Periodic natural blink (~every 3.2 - 4.8s)
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkDur = 0.14;
        blinkTimer = 3.2 + Math.random() * 1.6;
      }
      const isBlinking = blinkDur > 0;
      if (blinkDur > 0) blinkDur -= dt;

      // Map semantic speech cue to presenter gesture
      let cueAction: CharacterAction | null = null;
      if (p.autoActFromSpeech && isSpeaking) {
        if (lip.cue === 'wave') cueAction = 'wave';
        else if (lip.cue === 'surprise') cueAction = 'shock';
        else if (lip.cue === 'think') cueAction = 'think';
        else if (lip.cue === 'happy') cueAction = 'laugh';
        else if (lip.cue === 'question') cueAction = 'shrug';
        else if (lip.cue === 'point') cueAction = 'pointRight';
      }

      const liveAct = cueAction ?? p.action;
      const liveExpr: ExpressionKey = p.expression;

      let nextFrame: HostFrameKey = 'base';

      if (liveAct === 'wave') {
        nextFrame = 'wave';
      } else if (liveAct === 'laugh' || liveExpr === 'neseli') {
        nextFrame = 'neseli';
      } else if (liveAct === 'shock' || liveExpr === 'saskin') {
        nextFrame =
          isSpeaking && smoothOpen < 0.08 && Math.sin(elapsed * 5.2) > 0.72
            ? 'base'
            : 'saskin';
      } else if (liveAct === 'sad' || liveExpr === 'uzgun') {
        nextFrame = 'uzgun';
      } else if (liveAct === 'think' || liveExpr === 'dusunen') {
        nextFrame = 'dusunen';
      } else if (liveExpr === 'kizgin') {
        nextFrame = 'kizgin';
      } else {
        // Warm viewer-facing presenter: switches seamlessly between base smile, open speaking smile, and blink!
        if (isSpeaking && smoothOpen > 0.14) {
          nextFrame = 'mutlu';
        } else if (isBlinking) {
          nextFrame = 'blink';
        } else {
          nextFrame = 'base';
        }
      }

      if (nextFrame !== lastFrame) {
        lastFrame = nextFrame;
        setActiveFrame(nextFrame);
      }

      // Calm breathing + expressive speaking sway directly via transform (GPU-composited, zero React re-render!)
      const breathe = Math.sin(elapsed * 1.55);
      const targetScaleY = 1 + breathe * 0.008 + smoothOpen * 0.012;
      const targetShiftY = breathe * -2.2 - emphasis * 3.0 - (isSpeaking ? smoothOpen * 2.5 : 0);

      let targetTilt = Math.sin(elapsed * 0.85) * 0.65;
      let targetShiftX = Math.sin(elapsed * 0.55) * 2.5;

      if (isSpeaking) {
        targetTilt += Math.sin(elapsed * 2.2) * (1.2 + emphasis * 0.9);
        targetShiftX += Math.sin(elapsed * 1.5) * 2.2;
      }
      if (liveAct === 'wave') {
        targetTilt += -1.8 + Math.sin(elapsed * 4.2) * 1.4;
      } else if (liveAct === 'think' || liveExpr === 'dusunen') {
        targetTilt += 2.2;
      } else if (liveAct === 'shock' || liveExpr === 'saskin') {
        targetTilt += -1.2;
      } else if (liveAct === 'sad' || liveExpr === 'uzgun') {
        targetTilt += -1.8;
      } else if (p.glanceRight || liveAct === 'pointRight') {
        targetTilt += 2.4;
        targetShiftX += 6;
      } else if (liveAct === 'shrug') {
        targetTilt += Math.sin(elapsed * 2.6) * 2.1;
      }

      const sk = Math.min(1, dt * 7);
      smoothTilt += (targetTilt - smoothTilt) * sk;
      smoothShiftX += (targetShiftX - smoothShiftX) * sk;
      smoothShiftY += (targetShiftY - smoothShiftY) * sk;
      smoothScaleY += (targetScaleY - smoothScaleY) * sk;

      const el = containerRef.current;
      if (el) {
        el.style.transform = `translate3d(${smoothShiftX.toFixed(2)}px, ${smoothShiftY.toFixed(2)}px, 0) rotate(${smoothTilt.toFixed(2)}deg) scaleY(${smoothScaleY.toFixed(4)})`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const colorFilter = getHostFilter(cppStyle.id);

  return (
    <div className="relative w-full h-full flex items-end justify-center overflow-visible pointer-events-none select-none">
      <div
        ref={containerRef}
        className="relative w-full h-full origin-bottom will-change-transform"
        style={{
          filter:
            colorFilter === 'none'
              ? 'drop-shadow(0 18px 28px rgba(8,12,20,0.42))'
              : `${colorFilter} drop-shadow(0 18px 28px rgba(8,12,20,0.44))`,
          transition: 'filter 420ms ease',
        }}
      >
        {HOST_FRAMES.map((frame) => {
          const isCurrent = frame.key === activeFrame;
          return (
            <img
              key={frame.key}
              src={frame.src}
              alt={isCurrent ? 'Ege' : ''}
              aria-hidden={!isCurrent}
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain object-bottom"
              style={{
                opacity: isCurrent ? 1 : 0,
                transition:
                  frame.key === 'blink' || frame.key === 'mutlu' || frame.key === 'base'
                    ? 'opacity 60ms linear'
                    : 'opacity 140ms ease-out',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
