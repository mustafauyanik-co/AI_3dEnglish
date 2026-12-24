import { useState } from 'react';
import type { SettingTheme, StoryMode } from '../types';

interface StoryBackgroundsProps {
  theme: SettingTheme;
  mode: StoryMode;
  time: number;
  sceneId?: string;
  progress?: number;
  parallaxX?: number;
}

const GENERATED_BACKGROUNDS: Partial<
  Record<SettingTheme, { gercek: string; abarti: string; altGercek: string; altAbarti: string }>
> = {
  balcony: {
    gercek: '/src/assets/images/bg_balcony_real_1798127276291.jpg',
    abarti: '/src/assets/images/bg_balcony_epic_1798127276711.jpg',
    altGercek: 'Güneşli Türk apartman balkonu ve çiçekli teras',
    altAbarti: 'Altın bulutların üzerinde yükselen masal şatosu balkonu',
  },
  kitchen: {
    gercek: '/src/assets/images/bg_kitchen_real_1798127278395.jpg',
    abarti: '/src/assets/images/bg_kitchen_armory_1798127279154.jpg',
    altGercek: 'Aydınlık ahşap tezgâhlı aile mutfağı',
    altAbarti: 'Altın ışık huzmeli görkemli şato cephaneliği',
  },
  sea: {
    gercek: '/src/assets/images/bg_bathroom_real_1798127280243.jpg',
    abarti: '/src/assets/images/bg_ocean_epic_1798127279739.jpg',
    altGercek: 'Sarı ördekli ve aydınlık aynalı aile banyosu',
    altAbarti: 'Ay ışığında köpük baloncuklarıyla dolu masal okyanusu',
  },
};

export function StoryBackgrounds({
  theme,
  mode,
  time,
  sceneId,
  progress = 0.5,
  parallaxX = 0,
}: StoryBackgroundsProps) {
  const isAbarti = mode === 'abarti';
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  // Episode 1 Scene 6 takes place by the marigold flower on the very same balcony for seamless visual continuity
  const effectiveTheme: SettingTheme = sceneId === 'ep1-s6' ? 'balcony' : theme;
  const bgEntry = GENERATED_BACKGROUNDS[effectiveTheme];
  const imgSrc = bgEntry ? (isAbarti ? bgEntry.abarti : bgEntry.gercek) : undefined;
  const imgAlt = bgEntry ? (isAbarti ? bgEntry.altAbarti : bgEntry.altGercek) : '';
  const hasWorkingImage = Boolean(imgSrc && !failedSrcs[imgSrc]);

  // Smooth continuous cinematic Ken Burns drift + character-reactive parallax!
  const driftX = Math.sin(time * 0.24) * 14 - parallaxX * 0.08;
  const driftY = Math.cos(time * 0.19) * 5;
  const bgScale =
    effectiveTheme === 'balcony' && sceneId === 'ep1-s6'
      ? 1.14 + Math.sin(time * 0.22) * 0.02
      : 1.09 + progress * 0.04 + Math.sin(time * 0.25) * 0.015;

  // Dynamic environmental overlays that bring every 3D plate alive (zero static backgrounds!)
  const renderLiveAtmosphere = () => {
    if (effectiveTheme === 'balcony' && !isAbarti) {
      return (
        <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sunShaftReal" x1="100%" y1="0%" x2="20%" y2="100%">
              <stop offset="0%" stopColor="#FFF2B8" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#FFE899" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FFE899" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Breathing golden afternoon sunbeams */}
          <polygon
            points={`1060,0 1280,0 ${680 + Math.sin(time * 0.4) * 45},720 ${360 + Math.sin(time * 0.4) * 30},720`}
            fill="url(#sunShaftReal)"
            opacity={0.7 + Math.sin(time * 0.7) * 0.2}
          />
          {/* Drifting cloud shadow wisps across upper sky */}
          <g fill="#FFFFFF" opacity="0.26">
            <ellipse cx={(time * 18 + 260) % 1560 - 140} cy={125} rx="115" ry="20" />
            <ellipse cx={(time * 12 + 860) % 1560 - 140} cy={92} rx="88" ry="15" />
          </g>
          {/* Gentle soaring distant swallows */}
          {[0, 1].map((i) => {
            const bx = (time * (28 + i * 10) + 420 + i * 310) % 1460 - 90;
            const by = 148 + i * 42 + Math.sin(time * 2.2 + i) * 14;
            const flap = Math.sin(time * 9 + i * 2) * 7;
            return (
              <path
                key={i}
                d={`M${bx - 12} ${by + flap} Q${bx - 4} ${by - 5} ${bx} ${by} Q${bx + 4} ${by - 5} ${bx + 12} ${by + flap}`}
                fill="none"
                stroke="#3C4E63"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.58"
              />
            );
          })}
          {/* Floating warm pollen petals drifting gently across balcony */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const px = (1280 - ((time * (22 + i * 4) + i * 195) % 1380) + 50);
            const py = 120 + ((i * 82 + Math.sin(time * 1.4 + i) * 34 + time * 14) % 520);
            return (
              <ellipse
                key={i}
                cx={px}
                cy={py}
                rx={4.5}
                ry={2.6}
                fill={i % 2 === 0 ? '#FFE278' : '#FFFFFF'}
                opacity={0.52}
                transform={`rotate(${time * 50 + i * 40} ${px} ${py})`}
              />
            );
          })}
        </svg>
      );
    }

    if (effectiveTheme === 'balcony' && isAbarti) {
      return (
        <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="epicBeam" x1="85%" y1="0%" x2="10%" y2="100%">
              <stop offset="0%" stopColor="#FFE196" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#F5B84B" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#F5B84B" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="mistDrift" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFE09C" stopOpacity="0" />
              <stop offset="50%" stopColor="#FFE09C" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#FFE09C" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Sweeping volumetric castle sun rays */}
          <polygon
            points={`1020,40 1220,90 ${480 + Math.sin(time * 0.5) * 60},720 ${180 + Math.sin(time * 0.5) * 40},720`}
            fill="url(#epicBeam)"
            opacity={0.75 + Math.sin(time * 0.9) * 0.22}
          />
          {/* Drifting golden cloud mist below battlements */}
          <rect
            x={-280 + ((time * 24) % 560)}
            y={380}
            width="920"
            height="140"
            fill="url(#mistDrift)"
          />
          {/* Rising golden sparks & wind streaks */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
            const sx = (i * 116 + Math.sin(time * 1.3 + i) * 38) % 1280;
            const sy = 680 - ((time * (38 + (i % 4) * 14) + i * 74) % 660);
            return (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={2.2 + (i % 3) * 1.4}
                fill={i % 3 === 0 ? '#FFFFFF' : '#FFD45C'}
                opacity={0.4 + 0.45 * Math.sin(time * 3.5 + i)}
              />
            );
          })}
          {/* Epic rushing wind lines in high sky */}
          {[0, 1, 2].map((i) => {
            const wx = 1400 - ((time * (190 + i * 45) + i * 480) % 1680);
            const wy = 145 + i * 95;
            return (
              <line
                key={i}
                x1={wx}
                y1={wy}
                x2={wx + 120 + i * 30}
                y2={wy - 8}
                stroke="#FFE9B5"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.26"
              />
            );
          })}
        </svg>
      );
    }

    if (effectiveTheme === 'kitchen' && !isAbarti) {
      return (
        <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="kitchenSun" x1="100%" y1="10%" x2="10%" y2="95%">
              <stop offset="0%" stopColor="#FFF6CC" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#FFF6CC" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            points="1080,60 1280,180 680,720 340,720"
            fill="url(#kitchenSun)"
            opacity={0.75 + Math.sin(time * 0.6) * 0.16}
          />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const mx = 520 + ((i * 92 + Math.sin(time * 0.8 + i) * 28) % 690);
            const my = 140 + ((i * 68 + time * (8 + (i % 3) * 4)) % 460);
            return <circle key={i} cx={mx} cy={my} r={2.2 + (i % 2)} fill="#FFF8DC" opacity={0.48} />;
          })}
        </svg>
      );
    }

    if (effectiveTheme === 'kitchen' && isAbarti) {
      return (
        <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="sconceGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFD86B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F29F3D" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Warm flickering lantern aura over the oak pedestal */}
          <circle
            cx="1095"
            cy="350"
            r={135 + Math.sin(time * 4.5) * 14}
            fill="url(#sconceGlow)"
            opacity={0.55 + Math.sin(time * 6.2) * 0.14}
          />
          {/* Floating magical dust specks */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const mx = 120 + ((i * 124 + Math.sin(time * 0.9 + i) * 32) % 1080);
            const my = 660 - ((time * (18 + (i % 3) * 10) + i * 74) % 580);
            return (
              <circle
                key={i}
                cx={mx}
                cy={my}
                r={2 + (i % 3) * 1.2}
                fill="#FFE48A"
                opacity={0.35 + 0.45 * Math.sin(time * 3 + i)}
              />
            );
          })}
        </svg>
      );
    }

    if (effectiveTheme === 'sea' && !isAbarti) {
      return (
        <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* Drifting cozy bathroom steam wisps */}
          {[0, 1, 2].map((i) => {
            const sx = 460 + i * 160 + Math.sin(time * 0.65 + i * 1.8) * 35;
            const sy = 500 - ((time * 24 + i * 130) % 340);
            return (
              <ellipse
                key={i}
                cx={sx}
                cy={sy}
                rx={70 + i * 18}
                ry={26}
                fill="#FFFFFF"
                opacity={0.14}
              />
            );
          })}
          {/* Rising clean pearlescent soap bubbles */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const bx = 680 + i * 95 + Math.sin(time * 1.4 + i) * 26;
            const by = 600 - ((time * (32 + (i % 3) * 10) + i * 92) % 480);
            const r = 8 + (i % 3) * 5;
            return (
              <g key={i} opacity="0.62">
                <circle cx={bx} cy={by} r={r} fill="#FFFFFF" fillOpacity="0.18" stroke="#FFFFFF" strokeWidth="1.8" />
                <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.24} fill="#FFFFFF" />
              </g>
            );
          })}
        </svg>
      );
    }

    if (effectiveTheme === 'sea' && isAbarti) {
      return (
        <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* Twinkling sky stars */}
          {[
            [110, 95], [220, 165], [340, 75], [890, 92], [1040, 150], [1165, 88], [760, 130],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={2.5 + (i % 2) * 1.5}
              fill="#FFF6CC"
              opacity={0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + i * 1.3))}
            />
          ))}
          {/* Shimmering floating iridescent soap bubbles */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const bx = 110 + i * 185 + Math.sin(time * 1.15 + i * 1.1) * 34;
            const by = 610 - ((time * (28 + (i % 3) * 12) + i * 95) % 520);
            const r = 14 + (i % 3) * 10;
            return (
              <g key={i} opacity="0.72">
                <circle
                  cx={bx}
                  cy={by}
                  r={r}
                  fill="#90EBF8"
                  fillOpacity="0.14"
                  stroke={i % 2 === 0 ? '#E8FCFF' : '#F4C9FF'}
                  strokeWidth="2.2"
                />
                <ellipse cx={bx - r * 0.34} cy={by - r * 0.36} rx={r * 0.28} ry={r * 0.16} fill="#FFFFFF" opacity="0.82" transform={`rotate(-30 ${bx - r * 0.34} ${by - r * 0.36})`} />
              </g>
            );
          })}
          {/* Friendly glowing bubble monster bobbing playfully over the ocean waves */}
          <g transform={`translate(935, ${375 + Math.sin(time * 1.9) * 14}) scale(${0.86 + Math.sin(time * 1.3) * 0.04})`}>
            <circle cx="0" cy="0" r="76" fill="#5ED6E6" fillOpacity="0.72" stroke="#E4FDFF" strokeWidth="4" />
            <ellipse cx="-24" cy="-32" rx="18" ry="10" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 -24 -32)" />
            <circle cx="-26" cy="-14" r="12" fill="#FFFFFF" />
            <circle cx="24" cy="-14" r="12" fill="#FFFFFF" />
            <circle cx="-26" cy="-12" r="6" fill="#14324D" />
            <circle cx="24" cy="-12" r="6" fill="#14324D" />
            <circle cx="-28" cy="-15" r="2.2" fill="#FFFFFF" />
            <circle cx="22" cy="-15" r="2.2" fill="#FFFFFF" />
            <path d="M-24 20 Q0 42 24 20" fill="none" stroke="#14324D" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </svg>
      );
    }

    return null;
  };

  if (hasWorkingImage && imgSrc) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#1D2738]">
        {/* High-fidelity 3D CGI background plate with continuous depth camera motion */}
        <img
          src={imgSrc}
          alt={imgAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrcs((prev) => ({ ...prev, [imgSrc]: true }))}
          className="w-full h-full object-cover will-change-transform"
          style={{
            transform: `scale(${bgScale}) translate3d(${driftX}px, ${driftY}px, 0)`,
            transformOrigin: '50% 62%',
            filter:
              effectiveTheme === 'balcony' && sceneId === 'ep1-s6'
                ? isAbarti
                  ? 'saturate(1.18) brightness(1.04)'
                  : 'saturate(1.1) brightness(1.03)'
                : isAbarti
                ? 'saturate(1.1) contrast(1.04)'
                : 'none',
          }}
        />
        {/* Live animated atmospheric lighting, mist, birds, embers & bubbles */}
        <div className="absolute inset-0 pointer-events-none">{renderLiveAtmosphere()}</div>
      </div>
    );
  }

  // Fallback SVG backgrounds for forest/park, bedroom/school/space, or failed image loads
  const cloudShift = Math.sin(time * 0.25) * 38;
  if (effectiveTheme === 'forest' || effectiveTheme === 'park') {
    return (
      <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="gardenSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isAbarti ? '#15342B' : '#96D3EC'} />
            <stop offset="65%" stopColor={isAbarti ? '#2E6650' : '#EBF5D8'} />
            <stop offset="100%" stopColor={isAbarti ? '#D9AA4A' : '#C7DEB0'} />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#gardenSky)" />
        <g transform={`translate(${cloudShift},0)`} fill="#FFFFFF" opacity={isAbarti ? 0.16 : 0.72}>
          <ellipse cx="420" cy="120" rx="115" ry="28" />
          <ellipse cx="940" cy="165" rx="130" ry="30" />
        </g>
        <circle cx="980" cy="140" r={isAbarti ? 96 : 58} fill={isAbarti ? '#FFD86B' : '#FFF4BD'} opacity={isAbarti ? 0.6 : 0.92} />
        {[120, 320, 960, 1150].map((tx, idx) => (
          <g key={tx} transform={`translate(${tx - parallaxX * 0.06}, 410)`}>
            <rect x="-18" y="20" width="36" height="175" fill={isAbarti ? '#2B1F16' : '#855A3C'} />
            <circle cx="0" cy="-25" r={idx % 2 === 0 ? 95 : 80} fill={isAbarti ? '#1E4C3C' : '#65754A'} />
            <circle cx="28" cy="-58" r={58} fill={isAbarti ? '#2F6B54' : '#7D9658'} />
          </g>
        ))}
        <path d="M0 555 Q340 505 680 545 T1280 520 L1280 720 L0 720 Z" fill={isAbarti ? '#244A39' : '#8CA86B'} />
        <g transform={`translate(930, 490) scale(${isAbarti ? 1.55 : 1.05})`}>
          <line x1="0" y1="0" x2="0" y2="95" stroke="#3E6135" strokeWidth="10" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
            <ellipse key={ang} cx="0" cy="-22" rx="10" ry="22" fill="#F5C33B" transform={`rotate(${ang})`} />
          ))}
          <circle cx="0" cy="0" r="13" fill="#A65E18" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 1280 720" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bedWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isAbarti ? '#131D3A' : '#F4EFE4'} />
          <stop offset="100%" stopColor={isAbarti ? '#27386A' : '#E5DCCB'} />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bedWall)" />
      {isAbarti ? (
        <g fill="#FFE484">
          {[140, 260, 410, 560, 740, 880, 1020, 1140].map((sx, i) => (
            <circle key={sx} cx={sx} cy={90 + ((i * 73) % 210)} r={3 + (i % 3)} opacity={0.45 + 0.45 * Math.sin(time * 2 + i)} />
          ))}
        </g>
      ) : (
        <g>
          <rect x="820" y="95" width="260" height="240" rx="12" fill="#C4DFEF" stroke="#FFFFFF" strokeWidth="14" />
          <line x1="950" y1="95" x2="950" y2="335" stroke="#FFFFFF" strokeWidth="10" />
          <polygon points="820,95 1080,95 960,555 580,555" fill="#FFF8D6" opacity="0.22" />
        </g>
      )}
      <rect x="0" y="555" width="1280" height="165" fill={isAbarti ? '#253159' : '#DFC7A7'} />
      <rect x="0" y="545" width="1280" height="18" fill={isAbarti ? '#344475' : '#C9AE8A'} />
      <ellipse cx="640" cy="635" rx="340" ry="42" fill={isAbarti ? '#4A76A8' : '#6C91B8'} opacity="0.45" />
      <g transform="translate(80, 420)">
        <rect x="0" y="45" width="260" height="95" rx="14" fill={isAbarti ? '#3D4F85' : '#4A76A8'} />
        <rect x="10" y="18" width="90" height="40" rx="12" fill="#FFFFFF" />
        <rect x="-12" y="10" width="22" height="145" rx="6" fill="#8C5D3B" />
      </g>
    </svg>
  );
}
