import { useEffect, useMemo, useRef, useState } from 'react';
import type { ExpressionKey, Scene, StoryMode } from '../types';
import type { CharacterAction } from './RiggedCharacter';
import { EgeHostPortrait } from './EgeHostPortrait';
import { resolveScenePhoto } from '../data/photos';
import { getCppStyle, type CppStyleRecipe } from '../data/cppStyles';

interface SceneBackdropProps {
  scene: Scene;
  mode: StoryMode;
  isPlaying: boolean;
  progress?: number; // 0..1 exact playback progress synchronized to speech/audio
  actionOverride?: CharacterAction | null;
  expressionOverride?: ExpressionKey | null;
  cppStyle?: CppStyleRecipe;
}

export function SceneBackdrop({
  scene,
  mode,
  isPlaying,
  progress = 0,
  actionOverride,
  expressionOverride,
  cppStyle,
}: SceneBackdropProps) {
  const isAbarti = mode === 'abarti';
  const activeStyle = cppStyle ?? getCppStyle('natural');
  const [ambientTime, setAmbientTime] = useState(0);

  // Strictly lock background photo to the CURRENT scene so visuals NEVER drift out of sync with speech!
  const scenePhoto = useMemo(
    () => resolveScenePhoto(scene.photoKey, scene.settingTheme),
    [scene.photoKey, scene.settingTheme]
  );

  const [activeSrc, setActiveSrc] = useState(scenePhoto.src);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (scenePhoto.src === activeSrc) return;
    setPrevSrc(activeSrc);
    setActiveSrc(scenePhoto.src);
    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = window.setTimeout(() => {
      setPrevSrc(null);
      fadeTimerRef.current = null;
    }, 520);
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    };
  }, [scenePhoto.src, activeSrc]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAmbientTime((p) => p + dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const activeAction: CharacterAction = actionOverride ?? 'explain';
  const activeExpression = expressionOverride ?? scene.expression;

  // Smooth calm full-screen Ken Burns camera motion locked to scene progress (0..1)
  const clamped = Math.min(1, Math.max(0, progress));
  const kenBurnsScale = 1.03 + clamped * 0.06;
  const kenBurnsX = (clamped - 0.5) * 18;

  const showRain =
    scenePhoto.atmosphere === 'rain' || activeStyle.atmosphereHint === 'rain';
  const showDust =
    scenePhoto.atmosphere === 'dust' ||
    scenePhoto.atmosphere === 'golden' ||
    activeStyle.atmosphereHint === 'warmDust' ||
    activeStyle.atmosphereHint === 'sunsetGlow';
  const showSunsetGlow = activeStyle.atmosphereHint === 'sunsetGlow';

  const rainDrops = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        x: (i * 53) % 100,
        delay: (i * 0.19) % 1,
        len: 26 + (i % 4) * 14,
        opacity: 0.14 + (i % 3) * 0.07,
      })),
    []
  );

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: 28 + ((i * 41) % 68),
        y: 12 + ((i * 29) % 72),
        r: 1.5 + (i % 3) * 1,
        speed: 0.28 + (i % 4) * 0.11,
        phase: i * 1.3,
      })),
    []
  );

  const photoFilter =
    activeStyle.id === 'natural' && isAbarti
      ? 'contrast(1.06) saturate(1.12) brightness(1.0)'
      : activeStyle.photoFilter;

  return (
    <div className="relative isolate w-full h-full overflow-hidden select-none bg-[#121926]">
      {/* Layer 1: FULL-SCREEN Story Photograph Locked 1-to-1 to Current Scene */}
      <div className="absolute inset-0 overflow-hidden">
        {prevSrc && (
          <img
            src={prevSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 ease-out"
            style={{ filter: photoFilter, transform: 'scale(1.05)' }}
          />
        )}
        <img
          src={activeSrc}
          alt={scenePhoto.alt}
          className="absolute inset-0 w-full h-full object-cover will-change-transform opacity-100 transition-[filter] duration-500"
          style={{
            filter: photoFilter,
            transform: `scale(${kenBurnsScale}) translate3d(${kenBurnsX}px, 0px, 0)`,
            transformOrigin: '62% 50%',
          }}
        />
      </div>

      {/* Layer 1b: cpp-3d-styles Recipe Color Grade Overlay */}
      {activeStyle.tintOverlay !== 'transparent' && (
        <div
          className="absolute inset-0 pointer-events-none z-[5] transition-opacity duration-500"
          style={{ background: activeStyle.tintOverlay }}
        />
      )}

      {showSunsetGlow && (
        <div
          className="absolute inset-0 pointer-events-none z-[6]"
          style={{
            background:
              'radial-gradient(circle at 82% 24%, rgba(255,158,112,0.28) 0%, rgba(216,110,92,0.12) 32%, transparent 65%)',
          }}
        />
      )}

      {/* Layer 2: Subtle Live Environmental Mood Matching Photo & Selected Recipe */}
      <svg
        viewBox="0 0 1280 720"
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {showRain && (
          <g stroke="#E6F2FF" strokeWidth="1.3" strokeLinecap="round">
            {rainDrops.map((d, idx) => {
              const t = (ambientTime * 1.38 + d.delay) % 1;
              const x = (d.x / 100) * 1280 + 80 - t * 80;
              const y = t * 780 - 60;
              return (
                <line
                  key={idx}
                  x1={x}
                  y1={y}
                  x2={x - 9}
                  y2={y + d.len}
                  opacity={d.opacity}
                />
              );
            })}
          </g>
        )}
        {showDust && (
          <g
            fill={
              activeStyle.atmosphereHint === 'sunsetGlow'
                ? '#FFD0A6'
                : isAbarti ||
                  scenePhoto.atmosphere === 'golden' ||
                  activeStyle.atmosphereHint === 'warmDust'
                ? '#FFE7A3'
                : '#FFFDF5'
            }
          >
            {dustMotes.map((m, idx) => {
              const cx = (m.x / 100) * 1280 + Math.sin(ambientTime * m.speed + m.phase) * 20;
              const cy = (m.y / 100) * 720 + Math.cos(ambientTime * m.speed * 0.7 + m.phase) * 14;
              const op = 0.2 + 0.22 * (0.5 + 0.5 * Math.sin(ambientTime * 1.4 + m.phase));
              return <circle key={idx} cx={cx} cy={cy} r={m.r} opacity={op} />;
            })}
          </g>
        )}
      </svg>

      {/* Subtle feathered left shading behind Ege so the full-screen photo stays vibrant and clear */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(14,20,30,0.42) 0%, rgba(14,20,30,0.18) 22%, rgba(14,20,30,0.0) 44%)',
        }}
      />

      {/* Discreet top-right scene photo caption */}
      {scene.photoCaption && (
        <div className="absolute top-4 right-4 z-30 pointer-events-none hidden sm:flex items-center px-3 py-1.5 rounded-lg bg-[#101722]/78 border border-white/15">
          <span className="text-[11px] font-medium text-white/92 max-w-[260px] truncate">
            {scene.photoCaption}
          </span>
        </div>
      )}

      {/* Layer 3: Faithful Pixar-Quality Animated Host Ege (built directly from user character photos!) */}
      <div className="absolute bottom-[-2%] left-[-2%] sm:left-[0%] w-[46%] sm:w-[42%] lg:w-[40%] h-[96%] z-20 pointer-events-none">
        <EgeHostPortrait
          expression={activeExpression}
          action={activeAction}
          mode={mode}
          isPlaying={isPlaying}
          cppStyle={activeStyle}
          glanceRight={actionOverride === 'pointRight'}
          autoActFromSpeech={!actionOverride}
        />
      </div>

      {/* Measured bottom contrast scrim for crisp subtitle legibility */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none z-[25]"
        style={{
          background:
            'linear-gradient(to top, rgba(8,12,20,0.9) 0%, rgba(8,12,20,0.42) 60%, transparent 100%)',
        }}
      />
    </div>
  );
}
