import { useEffect, useRef, useState } from 'react';
import type { ExpressionKey, StoryMode } from '../types';
import { lipSyncEngine } from '../lib/lipSync';

export type CharacterAction =
  | 'explain'
  | 'pointRight'
  | 'count'
  | 'shrug'
  | 'listen'
  | 'walk'
  | 'wave'
  | 'shock'
  | 'think'
  | 'hero'
  | 'sad'
  | 'laugh'
  | 'idle';

export type CharacterProp = 'none' | 'toast' | 'shield' | 'spoon' | 'toothbrush' | 'sponge';
export type CharacterHat = 'none' | 'foamCrown' | 'colanderHelmet';

interface RiggedCharacterProps {
  expression: ExpressionKey;
  action: CharacterAction;
  mode: StoryMode;
  isPlaying: boolean;
  framing?: 'full' | 'waistUp';
  glanceRight?: boolean;
  autoActFromSpeech?: boolean;
  propLeft?: CharacterProp;
  propRight?: CharacterProp;
  hat?: CharacterHat;
  targetX?: number;
  targetFacing?: 1 | -1;
}

interface PoseState {
  x: number;
  facing: number;
  bodyY: number;
  squashX: number;
  squashY: number;
  torsoRot: number;
  headRot: number;
  headNod: number;
  headTurn: number; // 0 = front, +1 = turned clearly forward (+x)
  hairLag: number;
  // Front arm (near viewer, mounted right side of torso)
  fShoulder: number;
  fElbow: number; // ALWAYS <= 0 (anatomical forward bend!)
  fWrist: number;
  // Back arm (far side, mounted left side of torso)
  bShoulder: number;
  bElbow: number; // ALWAYS <= 0
  bWrist: number;
  // Front leg (near viewer)
  fHip: number;
  fKnee: number; // ALWAYS >= 0 (anatomical backward bend!)
  fAnkle: number;
  // Back leg (far side)
  bHip: number;
  bKnee: number; // ALWAYS >= 0
  bAnkle: number;
  // Face
  blink: number;
  mouthOpen: number;
  mouthRound: number;
  mouthSmile: number;
  browLeftY: number;
  browRightY: number;
  browLeftRot: number;
  browRightRot: number;
  gazeX: number;
  gazeY: number;
  eyeScale: number;
  eyeSquint: number;
  cheekGlow: number;
  hoodieSway: number;
}

const DEFAULT_POSE: PoseState = {
  x: -60,
  facing: 1,
  bodyY: 0,
  squashX: 1,
  squashY: 1,
  torsoRot: 0,
  headRot: 0,
  headNod: 0,
  headTurn: 0,
  hairLag: 0,
  fShoulder: 6,
  fElbow: -14,
  fWrist: 0,
  bShoulder: -6,
  bElbow: -14,
  bWrist: 0,
  fHip: -4,
  fKnee: 4,
  fAnkle: 0,
  bHip: 6,
  bKnee: 6,
  bAnkle: 0,
  blink: 0,
  mouthOpen: 0,
  mouthRound: 0,
  mouthSmile: 0.72,
  browLeftY: -2,
  browRightY: -2,
  browLeftRot: -4,
  browRightRot: 4,
  gazeX: 0,
  gazeY: 0,
  eyeScale: 1,
  eyeSquint: 0,
  cheekGlow: 0.38,
  hoodieSway: 0,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getExprTargets(expr: ExpressionKey) {
  switch (expr) {
    case 'saskin':
      return {
        browLeftY: -10,
        browRightY: -10,
        browLeftRot: -12,
        browRightRot: 12,
        mouthSmile: -0.1,
        eyeScale: 1.18,
        eyeSquint: 0,
        cheekGlow: 0.25,
      };
    case 'uzgun':
      return {
        browLeftY: -2,
        browRightY: -2,
        browLeftRot: -18,
        browRightRot: 18,
        mouthSmile: -0.88,
        eyeScale: 0.94,
        eyeSquint: 0,
        cheekGlow: 0.18,
      };
    case 'kizgin':
      return {
        browLeftY: 4,
        browRightY: 4,
        browLeftRot: 18,
        browRightRot: -18,
        mouthSmile: -0.65,
        eyeScale: 0.95,
        eyeSquint: 0,
        cheekGlow: 0.5,
      };
    case 'neseli':
      return {
        browLeftY: -6,
        browRightY: -6,
        browLeftRot: -6,
        browRightRot: 6,
        mouthSmile: 1,
        eyeScale: 1.05,
        eyeSquint: 1,
        cheekGlow: 0.65,
      };
    case 'dusunen':
      return {
        browLeftY: -7,
        browRightY: 3,
        browLeftRot: -10,
        browRightRot: 12,
        mouthSmile: 0.08,
        eyeScale: 1,
        eyeSquint: 0,
        cheekGlow: 0.3,
      };
    default:
      return {
        browLeftY: -3,
        browRightY: -3,
        browLeftRot: -5,
        browRightRot: 5,
        mouthSmile: 0.78,
        eyeScale: 1.04,
        eyeSquint: 0,
        cheekGlow: 0.4,
      };
  }
}

export function RiggedCharacter({
  expression,
  action,
  mode,
  isPlaying,
  framing = 'full',
  glanceRight = false,
  autoActFromSpeech = false,
  propLeft = 'none',
  propRight = 'none',
  hat = 'none',
  targetX,
  targetFacing,
}: RiggedCharacterProps) {
  const [pose, setPose] = useState<PoseState>(DEFAULT_POSE);
  const stateRef = useRef<PoseState>({ ...DEFAULT_POSE });
  const timeRef = useRef<number>(0);
  const walkPosRef = useRef<number>(-150);
  const walkDirRef = useRef<number>(1);
  const nextBlinkRef = useRef<number>(2.4);
  const prevTorsoRef = useRef<number>(0);

  const propsRef = useRef({
    expression,
    action,
    mode,
    isPlaying,
    framing,
    glanceRight,
    autoActFromSpeech,
    targetX,
    targetFacing,
  });
  propsRef.current = {
    expression,
    action,
    mode,
    isPlaying,
    framing,
    glanceRight,
    autoActFromSpeech,
    targetX,
    targetFacing,
  };

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      timeRef.current += dt;
      const t = timeRef.current;

      const {
        expression: expr,
        action: act,
        mode: md,
        isPlaying: playing,
        glanceRight: glance,
        autoActFromSpeech: liveSpeechAct,
        targetX: tX,
        targetFacing: tFacing,
      } = propsRef.current;
      const isAbarti = md === 'abarti';
      const ex = getExprTargets(expr);

      const target: PoseState = {
        ...DEFAULT_POSE,
        x: tX ?? stateRef.current.x,
        facing: tFacing ?? 1,
        browLeftY: ex.browLeftY,
        browRightY: ex.browRightY,
        browLeftRot: ex.browLeftRot,
        browRightRot: ex.browRightRot,
        mouthSmile: ex.mouthSmile,
        eyeScale: ex.eyeScale,
        eyeSquint: ex.eyeSquint,
        cheekGlow: ex.cheekGlow,
      };

      // Calm, grounded speaker breathing (ZERO bouncing or hopping!)
      const breath = Math.sin(t * 1.45);
      target.bodyY = breath * 1.2;
      target.headNod = Math.sin(t * 1.05 + 0.4) * 1.1;

      const lip = lipSyncEngine.sample();
      const talkEnergy = lip.active ? lip.energy : 0;

      // Viewer-facing, emotion- and topic-driven presenter gestures (never constantly pointing back!)
      let effectiveAct: CharacterAction = act;
      if (liveSpeechAct && (playing || lip.active)) {
        if (lip.active) {
          switch (lip.cue) {
            case 'count':
              effectiveAct = 'count';
              break;
            case 'question':
              effectiveAct = 'shrug';
              break;
            case 'surprise':
              effectiveAct = 'shock';
              break;
            case 'think':
              effectiveAct = 'think';
              break;
            case 'wave':
              effectiveAct = 'wave';
              break;
            case 'listen':
              effectiveAct = 'listen';
              break;
            case 'happy':
              effectiveAct = 'laugh';
              break;
            case 'point':
            default: {
              // Fall back to natural emotion-matched pose for the current scene topic
              if (expr === 'dusunen') effectiveAct = 'think';
              else if (expr === 'uzgun') effectiveAct = 'sad';
              else if (expr === 'saskin') effectiveAct = 'shock';
              else if (expr === 'neseli') effectiveAct = 'laugh';
              else effectiveAct = 'explain';
              break;
            }
          }
        } else {
          if (expr === 'dusunen') effectiveAct = 'think';
          else if (expr === 'uzgun') effectiveAct = 'sad';
          else if (expr === 'neseli') effectiveAct = 'laugh';
          else effectiveAct = 'explain';
        }
      }

      const activeGesture = effectiveAct;
      if (activeGesture === 'explain') {
        // Direct, warm eye contact with the viewer + natural conversational hands
        target.x = tX ?? 0;
        target.facing = tFacing ?? 1;
        target.bodyY = breath * 1.1;
        target.torsoRot = Math.sin(t * 0.78) * 1.4;
        target.headRot = Math.sin(t * 0.9) * 2.2;
        target.headTurn = Math.sin(t * 0.42) * 0.06;
        target.gazeX = Math.sin(t * 0.5) * 0.45;
        target.gazeY = -0.2;
        // Subtle open-hand storytelling rhythm near waist/chest
        target.fShoulder = -18 - talkEnergy * 11 + Math.sin(t * 1.35) * 4;
        target.fElbow = -44 - talkEnergy * 12 + Math.cos(t * 1.15) * 4.5;
        target.fWrist = Math.sin(t * 1.55) * 6;
        target.bShoulder = -14 - talkEnergy * 7 + Math.cos(t * 1.05) * 3.5;
        target.bElbow = -34 - talkEnergy * 8 + Math.sin(t * 1.05) * 3;
        target.bWrist = -4 + Math.cos(t * 1.4) * 4;
        target.fHip = -3;
        target.bHip = 4;
        target.browLeftY -= talkEnergy * 2.6;
        target.browRightY -= talkEnergy * 2.6;
      } else if (activeGesture === 'pointRight') {
        // Optional polite gesture toward the background ONLY when explicitly requested
        target.x = tX ?? 0;
        target.facing = tFacing ?? 1;
        target.bodyY = breath * 1.0;
        target.torsoRot = 1.6;
        target.headRot = 1.0;
        target.headTurn = 0.24;
        target.gazeX = 2.2;
        target.gazeY = -0.4;
        target.bShoulder = -64 + Math.sin(t * 1.2) * 2.5;
        target.bElbow = -28 + Math.sin(t * 1.2) * 2;
        target.bWrist = -8;
        target.fShoulder = -14 - talkEnergy * 8;
        target.fElbow = -36;
        target.fHip = -3;
        target.bHip = 4;
        target.browLeftY -= talkEnergy * 1.8;
        target.browRightY -= talkEnergy * 1.8;
      } else if (activeGesture === 'count') {
        // Viewer-facing composed teaching gesture counting key points
        const beat = Math.sin(t * 1.65);
        target.x = tX ?? 0;
        target.facing = tFacing ?? 1;
        target.bodyY = breath * 1.0;
        target.torsoRot = Math.sin(t * 0.7) * 0.9;
        target.headRot = Math.sin(t * 1.1) * 2.0;
        target.headTurn = Math.sin(t * 0.45) * 0.04;
        target.gazeX = 0;
        target.gazeY = -0.1;
        target.fShoulder = -28 + beat * 4;
        target.fElbow = -68 + beat * 6;
        target.fWrist = 5 + beat * 4.5;
        target.bShoulder = -16;
        target.bElbow = -40;
        target.fHip = -3;
        target.bHip = 4;
        target.browLeftY -= talkEnergy * 2.4;
        target.browRightY -= talkEnergy * 2.4;
      } else if (activeGesture === 'shrug') {
        // Warm viewer-facing curious "what do you think?" open-palm shrug
        target.x = tX ?? 0;
        target.facing = tFacing ?? 1;
        target.bodyY = -1.0;
        target.torsoRot = Math.sin(t * 0.8) * 0.8;
        target.headRot = 4.4;
        target.headTurn = 0.02;
        target.gazeX = 0;
        target.gazeY = -0.3;
        target.fShoulder = -28;
        target.fElbow = -58;
        target.fWrist = -14;
        target.bShoulder = -26;
        target.bElbow = -56;
        target.bWrist = -12;
        target.browLeftY = -6;
        target.browRightY = -3;
        target.mouthSmile = 0.35;
      } else if (activeGesture === 'listen') {
        // Attentive viewer-facing slight lean-in encouraging learner to repeat
        target.x = tX ?? 0;
        target.facing = tFacing ?? 1;
        target.bodyY = breath * 1.0;
        target.torsoRot = 1.6;
        target.headRot = -3.8;
        target.headTurn = 0;
        target.gazeX = 0;
        target.gazeY = -0.2;
        target.fShoulder = -40;
        target.fElbow = -82;
        target.fWrist = 10;
        target.bShoulder = -14;
        target.bElbow = -34;
        target.browLeftY = -4.5;
        target.browRightY = -4.5;
        target.mouthSmile = 0.8;
      } else if (activeGesture === 'walk') {
        if (typeof tX === 'number') {
          target.x = tX;
          target.facing = tFacing ?? (tX >= stateRef.current.x ? 1 : -1);
          walkPosRef.current = tX;
        } else {
          const speed = (isAbarti ? 98 : 74) * (playing ? 1 : 0.9);
          walkPosRef.current += walkDirRef.current * speed * dt;
          if (walkPosRef.current > 190) walkDirRef.current = -1;
          if (walkPosRef.current < -190) walkDirRef.current = 1;
          target.x = walkPosRef.current;
          target.facing = walkDirRef.current;
        }

        const cycle = t * (isAbarti ? 9.2 : 6.6);
        const s = Math.sin(cycle);
        const c = Math.cos(cycle);

        target.bodyY = -Math.abs(s) * (isAbarti ? 14 : 9);
        target.torsoRot = (isAbarti ? 12 : 7) + c * 2;
        target.headRot = -5 + Math.sin(cycle * 0.5) * 2.5;
        target.headTurn = 0.85;
        target.gazeX = 5;
        target.gazeY = -1;
        target.squashY = 1 + Math.abs(s) * 0.03;
        target.squashX = 1 - Math.abs(s) * 0.02;

        target.fHip = -s * (isAbarti ? 36 : 28);
        target.fKnee = Math.max(0, c) * (isAbarti ? 46 : 34) + 6;
        target.fAnkle = s * 10 - (c > 0 ? 10 : 0);

        target.bHip = s * (isAbarti ? 36 : 28);
        target.bKnee = Math.max(0, -c) * (isAbarti ? 46 : 34) + 6;
        target.bAnkle = -s * 10 - (c < 0 ? 10 : 0);

        target.fShoulder = s * (isAbarti ? 38 : 28);
        target.fElbow = -(isAbarti ? 52 : 34) - Math.max(0, -s) * 24;
        target.bShoulder = -s * (isAbarti ? 38 : 28);
        target.bElbow = -(isAbarti ? 52 : 34) - Math.max(0, s) * 24;
        target.hoodieSway = -(isAbarti ? 16 : 9) + c * 3;
      } else if (activeGesture === 'wave') {
        // Warm direct greeting wave looking straight at the viewer
        target.x = tX ?? 0;
        target.facing = tFacing ?? 1;
        target.bodyY = breath * 1.1;
        target.torsoRot = -0.5;
        target.headRot = 2.2;
        target.headTurn = 0;
        target.gazeX = 0;
        target.fShoulder = -88 + Math.sin(t * 3.8) * 6;
        target.fElbow = -42 + Math.sin(t * 3.8 - 0.4) * 6;
        target.fWrist = Math.sin(t * 3.8 - 0.6) * 8;
        target.bShoulder = 8;
        target.bElbow = -16;
        target.fHip = -3;
        target.bHip = 4;
        target.mouthSmile = 0.85;
      } else if (activeGesture === 'shock') {
        // Understated viewer-facing surprise — raised brows & slight lean back
        target.x = tX ?? 0;
        target.bodyY = breath * 0.8;
        target.torsoRot = -1.8;
        target.headRot = -1.2;
        target.headTurn = 0.04;
        target.fShoulder = -32;
        target.fElbow = -56;
        target.fWrist = -8;
        target.bShoulder = -28;
        target.bElbow = -52;
        target.eyeScale = 1.14;
        target.browLeftY = -8.5;
        target.browRightY = -8.5;
        target.gazeX = 0;
        target.gazeY = -0.6;
      } else if (activeGesture === 'think') {
        // Thoughtful speaker facing viewer with soft upward glance
        target.x = tX ?? 0;
        target.bodyY = breath * 0.9;
        target.torsoRot = 1.0;
        target.headRot = -3.6;
        target.headTurn = 0.06;
        target.fShoulder = -40;
        target.fElbow = -108;
        target.fWrist = 18;
        target.bShoulder = 8;
        target.bElbow = -20;
        target.gazeX = 0.8;
        target.gazeY = -2.2;
        target.browLeftY = -6;
        target.browRightY = 2.5;
      } else if (activeGesture === 'hero') {
        target.x = tX ?? 0;
        target.bodyY = breath * 1.0;
        target.torsoRot = 1.2;
        target.headRot = -1.2;
        target.headTurn = 0.04;
        target.fShoulder = -32;
        target.fElbow = -44;
        target.bShoulder = -46;
        target.bElbow = -32;
        target.browLeftY = -3;
        target.browRightY = -3;
        target.gazeX = 0;
      } else if (activeGesture === 'sad') {
        // Empathetic viewer-facing gentle concern
        target.x = tX ?? 0;
        target.bodyY = 1.5 + breath * 1.0;
        target.torsoRot = 2.4;
        target.headNod = 3.2;
        target.headRot = 2.8;
        target.headTurn = 0;
        target.fShoulder = -6;
        target.fElbow = -20;
        target.bShoulder = -4;
        target.bElbow = -18;
        target.gazeY = 2.0;
        target.gazeX = 0;
        target.mouthSmile = -0.55;
        target.browLeftRot = -12;
        target.browRightRot = 12;
      } else if (activeGesture === 'laugh') {
        // Warm, direct joyful smile & subtle relaxed shoulders looking at viewer
        target.x = tX ?? 0;
        target.bodyY = breath * 1.2 + Math.sin(t * 2.2) * 1.0;
        target.torsoRot = Math.sin(t * 1.6) * 1.2;
        target.headRot = Math.sin(t * 1.8) * 1.8;
        target.headTurn = 0;
        target.gazeX = 0;
        target.fShoulder = -18 - talkEnergy * 8;
        target.fElbow = -46;
        target.bShoulder = -14;
        target.bElbow = -38;
        target.eyeSquint = 0.72;
        target.mouthSmile = 0.96;
        target.cheekGlow = 0.62;
      } else {
        target.x = tX ?? 0;
        target.bodyY = breath * 1.0;
        target.headTurn = 0;
        target.gazeX = 0;
        target.fShoulder = -14 - talkEnergy * 10;
        target.fElbow = -34 - talkEnergy * 8;
        target.bShoulder = -8;
        target.bElbow = -24;
        target.fHip = -3;
        target.bHip = 4;
      }

      // REAL AUDIO-DRIVEN LIP SYNC + SUBTLE NATURAL NOD!
      if (lip.active) {
        target.mouthOpen = lip.open;
        target.mouthRound = lip.round;
        target.headNod += lip.energy * 2.2;
      } else if (activeGesture === 'shock' && expr === 'saskin' && !playing) {
        target.mouthOpen = 0.38;
        target.mouthRound = 0.72;
      } else {
        target.mouthOpen = 0;
        target.mouthRound = 0;
      }

      if (glance) {
        target.headTurn = Math.max(target.headTurn, 0.24);
        target.gazeX = 2.4;
      }

      // Auto-blink
      if (target.eyeSquint < 0.5) {
        if (t >= nextBlinkRef.current) {
          const blinkPhase = (t - nextBlinkRef.current) / 0.15;
          if (blinkPhase <= 1) {
            target.blink = Math.sin(blinkPhase * Math.PI);
          } else {
            nextBlinkRef.current = t + 2.4 + Math.random() * 2.5;
          }
        }
      }

      // Secondary overlapping hair lag
      const torsoVel = target.torsoRot - prevTorsoRef.current;
      prevTorsoRef.current = target.torsoRot;
      target.hairLag = Math.max(-8, Math.min(8, -torsoVel * 1.2 + Math.sin(t * 3.1) * 1.4));

      // Smooth, composed, unhurried interpolation (like a real calm speaker)
      const k = Math.min(1, dt * 6.2);
      const cur = stateRef.current;
      const next: PoseState = {
        x: lerp(cur.x, target.x, Math.min(1, dt * 12)),
        facing: target.facing,
        bodyY: lerp(cur.bodyY, target.bodyY, k),
        squashX: lerp(cur.squashX, target.squashX, k),
        squashY: lerp(cur.squashY, target.squashY, k),
        torsoRot: lerp(cur.torsoRot, target.torsoRot, k),
        headRot: lerp(cur.headRot, target.headRot, k),
        headNod: lerp(cur.headNod, target.headNod, k),
        headTurn: lerp(cur.headTurn, target.headTurn, Math.min(1, dt * 9)),
        hairLag: lerp(cur.hairLag, target.hairLag, Math.min(1, dt * 8)),
        fShoulder: lerp(cur.fShoulder, target.fShoulder, k),
        fElbow: Math.min(0, lerp(cur.fElbow, target.fElbow, k)), // hard anatomical clamp!
        fWrist: lerp(cur.fWrist, target.fWrist, k),
        bShoulder: lerp(cur.bShoulder, target.bShoulder, k),
        bElbow: Math.min(0, lerp(cur.bElbow, target.bElbow, k)), // hard anatomical clamp!
        bWrist: lerp(cur.bWrist, target.bWrist, k),
        fHip: lerp(cur.fHip, target.fHip, k),
        fKnee: Math.max(0, lerp(cur.fKnee, target.fKnee, k)), // hard anatomical clamp!
        fAnkle: lerp(cur.fAnkle, target.fAnkle, k),
        bHip: lerp(cur.bHip, target.bHip, k),
        bKnee: Math.max(0, lerp(cur.bKnee, target.bKnee, k)), // hard anatomical clamp!
        bAnkle: lerp(cur.bAnkle, target.bAnkle, k),
        blink: target.blink,
        mouthOpen: lerp(cur.mouthOpen, target.mouthOpen, Math.min(1, dt * 26)), // snappy lip-sync!
        mouthRound: lerp(cur.mouthRound, target.mouthRound, Math.min(1, dt * 20)),
        mouthSmile: lerp(cur.mouthSmile, target.mouthSmile, k),
        browLeftY: lerp(cur.browLeftY, target.browLeftY, k),
        browRightY: lerp(cur.browRightY, target.browRightY, k),
        browLeftRot: lerp(cur.browLeftRot, target.browLeftRot, k),
        browRightRot: lerp(cur.browRightRot, target.browRightRot, k),
        gazeX: lerp(cur.gazeX, target.gazeX, k),
        gazeY: lerp(cur.gazeY, target.gazeY, k),
        eyeScale: lerp(cur.eyeScale, target.eyeScale, k),
        eyeSquint: lerp(cur.eyeSquint, target.eyeSquint, k),
        cheekGlow: lerp(cur.cheekGlow, target.cheekGlow, k),
        hoodieSway: lerp(cur.hoodieSway, target.hoodieSway, Math.min(1, dt * 9)),
      };

      stateRef.current = next;
      setPose(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const jumpHeight = Math.max(0, -pose.bodyY);
  const shadowScaleX = Math.max(0.58, 1 - jumpHeight * 0.012);
  const shadowOpacity = Math.max(0.14, 0.3 - jumpHeight * 0.005);

  // Realistic grip-aligned 3D-shaded props (aligned with closed fist + forearm direction!)
  const renderPropBehindFingers = (kind: CharacterProp) => {
    if (kind === 'spoon') {
      // Sculpted beechwood spoon with wood grain and recessed scoop bowl
      return (
        <g transform="translate(0, 6) rotate(90)">
          <rect x="-3.8" y="-58" width="7.6" height="72" rx="3.8" fill="url(#woodSpoon)" stroke="#6E4118" strokeWidth="1.4" />
          <line x1="-1" y1="-44" x2="-1" y2="8" stroke="#9A6130" strokeWidth="0.9" opacity="0.55" />
          <ellipse cx="0" cy="-62" rx="12" ry="18.5" fill="url(#woodSpoon)" stroke="#6E4118" strokeWidth="1.4" />
          {/* Recessed inner scoop hollow */}
          <ellipse cx="0.5" cy="-61" rx="8.2" ry="13.5" fill="#A96E39" opacity="0.6" />
          <ellipse cx="-2.8" cy="-66" rx="3.4" ry="7.2" fill="#F2CAA0" opacity="0.55" />
        </g>
      );
    }
    if (kind === 'toothbrush') {
      return (
        <g transform="translate(0, 5) rotate(82)">
          <rect x="-3.4" y="-44" width="6.8" height="58" rx="3.4" fill="#3E97CF" stroke="#225A7F" strokeWidth="1.2" />
          <rect x="-2.2" y="-12" width="4.4" height="18" rx="2" fill="#E3F4FD" opacity="0.85" />
          <rect x="-3.2" y="-48" width="13" height="10" rx="2.2" fill="#FFFFFF" stroke="#CFD9E2" strokeWidth="0.9" />
          <g stroke="#BBD2E0" strokeWidth="0.9">
            <line x1="1" y1="-47" x2="1" y2="-39" />
            <line x1="4.5" y1="-47" x2="4.5" y2="-39" />
            <line x1="8" y1="-47" x2="8" y2="-39" />
          </g>
        </g>
      );
    }
    if (kind === 'toast') {
      return (
        <g transform="translate(7, 4) rotate(12)">
          {/* Toasted sourdough crust */}
          <rect x="-16" y="-14" width="32" height="28" rx="6.5" fill="#B56E2A" stroke="#6E3D12" strokeWidth="1.5" />
          <rect x="-12.5" y="-10.5" width="25" height="21" rx="4.2" fill="#EBBF60" />
          {/* Grill sear lines */}
          <g stroke="#C6812F" strokeWidth="1.4" opacity="0.5">
            <line x1="-9" y1="-5" x2="9" y2="-9" />
            <line x1="-9" y1="2" x2="9" y2="-2" />
          </g>
          {/* Melted cheddar drip */}
          <path d="M-10 3 Q-4 11 2 6 Q7 11 11 3" fill="#FFD94D" stroke="#D19819" strokeWidth="1.2" />
        </g>
      );
    }
    if (kind === 'sponge') {
      return (
        <g transform="translate(4, 5)">
          <rect x="-17" y="-12" width="34" height="24" rx="5.5" fill="#F2C84B" stroke="#B68314" strokeWidth="1.5" />
          <rect x="-17" y="4" width="34" height="8" rx="3" fill="#52915E" opacity="0.88" />
          <circle cx="-8" cy="-4" r="2.2" fill="#C99416" />
          <circle cx="0" cy="0" r="1.8" fill="#C99416" />
          <circle cx="8" cy="-3" r="2.6" fill="#C99416" />
          <circle cx="4" cy="-8" r="1.4" fill="#C99416" />
        </g>
      );
    }
    return null;
  };

  // Realistic beveled stainless steel pot-lid shield angled forward in 3/4 perspective!
  const renderPropInFrontOfHand = (kind: CharacterProp) => {
    if (kind === 'shield') {
      const isEpic = mode === 'abarti';
      return (
        <g transform="translate(11, 5) rotate(10)">
          {isEpic && (
            <ellipse cx="2" cy="0" rx="23" ry="42" fill="#F5C453" opacity="0.24" />
          )}
          {/* Beveled steel outer flange */}
          <ellipse cx="0" cy="0" rx="19" ry="38" fill="#6F8299" stroke={isEpic ? '#E8B843' : '#3E4D5E'} strokeWidth="2.4" />
          {/* Domed brushed metal body */}
          <ellipse cx="3" cy="0" rx="15.5" ry="32" fill="url(#steelShieldGrad)" />
          {/* Brushed radial highlight streak */}
          <path d="M-4 -25 Q6 -8 -2 24" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.58" />
          <path d="M2 -27 Q11 -6 4 22" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.35" />
          {/* Riveted collar & dark handle knob */}
          <ellipse cx="8" cy="0" rx="6.2" ry="11.5" fill={isEpic ? '#D9A736' : '#536274'} stroke="#2E3845" strokeWidth="1.2" />
          <ellipse cx="11.5" cy="0" rx="4.4" ry="8.5" fill="#2A3340" />
          <ellipse cx="12.5" cy="-2.5" rx="1.6" ry="3.2" fill="#8A9AB0" opacity="0.55" />
        </g>
      );
    }
    return null;
  };

  // Compute REAL 2.5D 3/4 head parallax offsets from pose.headTurn (0=front, 1=clearly facing right +x)
  const turn = pose.headTurn;
  const faceShift = turn * 15; // eyes/nose/mouth shift clearly forward toward travel direction!
  const nearEyeX = -18 + faceShift;
  const farEyeX = 22 + faceShift * 0.72;
  const farEyeScaleX = 1 - turn * 0.22; // genuine 3/4 perspective foreshortening!
  const noseX = 2 + faceShift * 1.15;
  const mouthX = 1 + faceShift * 0.92;
  const nearEarX = -54 + turn * 5;
  const farEarX = 54 - turn * 16;

  // Real audio lip-sync mouth geometry (open + rounded O/U vs wide E/I/A!)
  const mouthWidth = 17 - pose.mouthRound * 7; // wide for E/A, narrow round for O/U!
  const mouthHeight = 2 + pose.mouthOpen * 22;
  const smileCurve = pose.mouthSmile * 12;

  const isWaistUp = framing === 'waistUp';

  return (
    <svg
      viewBox={isWaistUp ? '285 88 330 282' : '0 0 900 540'}
      className="w-full h-full overflow-visible pointer-events-none select-none"
      preserveAspectRatio={isWaistUp ? 'xMidYMax meet' : 'xMidYMid meet'}
      aria-label="Sakin ve ifadeli, sesle uyumlu belden yukarısı 2.5D sunucu Ege karakteri"
    >
      <defs>
        <radialGradient id="skinHead" cx="46%" cy="32%" r="66%">
          <stop offset="0%" stopColor="#FFE1CA" />
          <stop offset="65%" stopColor="#F2B890" />
          <stop offset="100%" stopColor="#D68E64" />
        </radialGradient>
        <linearGradient id="skinLimb" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FCD1B0" />
          <stop offset="55%" stopColor="#EFAE85" />
          <stop offset="100%" stopColor="#D28C63" />
        </linearGradient>
        <linearGradient id="hoodieBlue" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#6D9ED1" />
          <stop offset="46%" stopColor="#4672A6" />
          <stop offset="86%" stopColor="#2F527E" />
          <stop offset="100%" stopColor="#223E63" />
        </linearGradient>
        <linearGradient id="hoodieSleeve" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#355A88" />
          <stop offset="45%" stopColor="#5D8DC2" />
          <stop offset="100%" stopColor="#2E4F7A" />
        </linearGradient>
        <linearGradient id="hoodieBack" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#416998" />
          <stop offset="100%" stopColor="#244267" />
        </linearGradient>
        <linearGradient id="denimGrad" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#6387B2" />
          <stop offset="45%" stopColor="#47688F" />
          <stop offset="100%" stopColor="#2B425E" />
        </linearGradient>
        <linearGradient id="denimBack" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#39577B" />
          <stop offset="100%" stopColor="#263B54" />
        </linearGradient>
        <linearGradient id="hairChestnut" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#945C38" />
          <stop offset="45%" stopColor="#653B22" />
          <stop offset="100%" stopColor="#3E2010" />
        </linearGradient>
        <linearGradient id="shirtWhite" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DFDDD6" />
          <stop offset="32%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F8F7F2" />
          <stop offset="100%" stopColor="#D7D4CC" />
        </linearGradient>
        <linearGradient id="woodSpoon" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9F6735" />
          <stop offset="45%" stopColor="#D89E62" />
          <stop offset="100%" stopColor="#945B2A" />
        </linearGradient>
        <radialGradient id="steelShieldGrad" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F8FBFE" />
          <stop offset="45%" stopColor="#C8D4E2" />
          <stop offset="82%" stopColor="#8597AD" />
          <stop offset="100%" stopColor="#5D7087" />
        </radialGradient>
        <radialGradient id="colanderBlue" cx="62%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#72A9E6" />
          <stop offset="42%" stopColor="#3B72B3" />
          <stop offset="84%" stopColor="#244B7A" />
          <stop offset="100%" stopColor="#163254" />
        </radialGradient>
        <linearGradient id="knightSteel" x1="15%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#F4F8FC" />
          <stop offset="28%" stopColor="#C3CFE0" />
          <stop offset="58%" stopColor="#8496AD" />
          <stop offset="88%" stopColor="#4F6178" />
          <stop offset="100%" stopColor="#344254" />
        </linearGradient>
        <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B88322" />
          <stop offset="40%" stopColor="#FCE07A" />
          <stop offset="68%" stopColor="#E6AF35" />
          <stop offset="100%" stopColor="#9E6D14" />
        </linearGradient>
        <linearGradient id="plumeRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E34B43" />
          <stop offset="55%" stopColor="#B82C26" />
          <stop offset="100%" stopColor="#7A1814" />
        </linearGradient>
        <radialGradient id="bubbleCrown" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E6F5FC" />
          <stop offset="100%" stopColor="#B8DCF0" />
        </radialGradient>
        <filter id="softShadow" x="-22%" y="-22%" width="144%" height="144%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#101828" floodOpacity="0.26" />
        </filter>
      </defs>

      {/* Ground contact shadow (only in full-body framing) */}
      {!isWaistUp && (
        <ellipse
          cx={450 + pose.x}
          cy={484}
          rx={68 * shadowScaleX}
          ry={14 * shadowScaleX}
          fill={mode === 'abarti' ? '#0C1426' : '#3C3228'}
          opacity={shadowOpacity}
        />
      )}

      {/* Character Root (y=0 = ground sole line!) */}
      <g
        transform={`translate(${450 + pose.x}, ${480 + pose.bodyY}) scale(${
          pose.facing * pose.squashX
        }, ${pose.squashY})`}
        filter="url(#softShadow)"
      >
        {/* BACK / FAR ARM (mounted behind torso) */}
        <g transform={`translate(0, -116) rotate(${pose.torsoRot})`}>
          <g transform={`translate(18, -72) rotate(${pose.bShoulder})`}>
            <circle cx="0" cy="0" r="11.5" fill="#355B87" />
            <rect x="-10.5" y="0" width="21" height="36" rx="10" fill="url(#hoodieBack)" />
            <path d="M-8 16 Q0 20 8 15" fill="none" stroke="#1E3858" strokeWidth="1.2" opacity="0.55" />
            <g transform={`translate(0, 34) rotate(${pose.bElbow})`}>
              <circle cx="0" cy="0" r="9.5" fill="#325580" />
              <rect x="-9" y="0" width="18" height="31" rx="8.5" fill="url(#hoodieBack)" />
              {/* Ribbed knit cuff */}
              <rect x="-9.6" y="24" width="19.2" height="8" rx="3" fill="#233E5F" />
              <g stroke="#192E47" strokeWidth="1" opacity="0.6">
                <line x1="-5" y1="25" x2="-5" y2="31" />
                <line x1="0" y1="25" x2="0" y2="31" />
                <line x1="5" y1="25" x2="5" y2="31" />
              </g>
              <g transform={`translate(0, 33) rotate(${pose.bWrist})`}>
                {renderPropBehindFingers(propRight)}
                <circle cx="0" cy="6" r="10.5" fill="#EBB189" />
                <ellipse cx="3" cy="8" rx="7" ry="4.5" fill="#F2BE99" />
                {renderPropInFrontOfHand(propRight)}
              </g>
            </g>
          </g>
        </g>

        {/* BACK / FAR LEG (Hip -> Knee -> Ankle = 38 + 52 + 24 = 114px!) */}
        <g transform={`translate(14, -114) rotate(${pose.bHip})`}>
          <path d="M-16 -4 L16 -4 L15 36 L-15 36 Z" fill="url(#denimBack)" />
          {/* Rolled denim cuff + ochre stitching */}
          <rect x="-16.2" y="28" width="32.4" height="10" rx="3" fill="#29405A" />
          <line x1="-15" y1="30" x2="15" y2="30" stroke="#D19A45" strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.8" />
          <g transform={`translate(0, 38) rotate(${pose.bKnee})`}>
            <rect x="-10.5" y="-4" width="21" height="54" rx="10" fill="#E4A77E" />
            {/* Ribbed crew sock */}
            <rect x="-11.5" y="40" width="23" height="16" rx="3" fill="#E6E4DC" />
            <line x1="-11" y1="44" x2="11" y2="44" stroke="#385E8F" strokeWidth="2.2" />
            <g transform={`translate(2, 52) rotate(${pose.bAnkle})`}>
              <path
                d="M-13 -2 L12 -2 C24 -2 32 7 32 16 C32 20 28 22 24 22 L-13 22 C-17 22 -18 18 -16 11 Z"
                fill="#EAECEF"
                stroke="#B9BFC9"
                strokeWidth="1.6"
              />
              <path d="M-15 17 L31 17 L31 22 L-15 22 Z" fill="#D8DCE3" />
              <path d="M-4 2 L4 2 L9 15 L1 15 Z" fill="#233E61" />
              <line x1="6" y1="6" x2="14" y2="8" stroke="#ABB3BF" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="10" y1="9" x2="18" y2="11" stroke="#ABB3BF" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* FRONT / NEAR LEG (Hip -> Knee -> Ankle = 114px exact!) */}
        <g transform={`translate(-10, -114) rotate(${pose.fHip})`}>
          <path d="M-16 -4 L16 -4 L15 36 L-15 36 Z" fill="url(#denimGrad)" />
          {/* Side jeans seam & rolled cuffed hem with warm gold topstitch */}
          <line x1="-13" y1="-2" x2="-12" y2="29" stroke="#D19A45" strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.72" />
          <rect x="-16.5" y="28" width="33" height="10" rx="3" fill="#355275" />
          <line x1="-15.5" y1="30.5" x2="15.5" y2="30.5" stroke="#E0AB4D" strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.9" />
          <g transform={`translate(0, 38) rotate(${pose.fKnee})`}>
            <rect x="-10.5" y="-4" width="21" height="54" rx="10" fill="url(#skinLimb)" />
            {/* Ribbed crew sock with sporty stripe */}
            <rect x="-11.5" y="40" width="23" height="16" rx="3" fill="#F8F7F2" />
            <line x1="-11" y1="44" x2="11" y2="44" stroke="#4672A6" strokeWidth="2.4" />
            <line x1="-11" y1="48" x2="11" y2="48" stroke="#E5AF2E" strokeWidth="1.3" opacity="0.85" />
            <g transform={`translate(2, 52) rotate(${pose.fAnkle})`}>
              {/* Stitched white & navy sneaker */}
              <path
                d="M-13 -2 L12 -2 C24 -2 32 7 32 16 C32 20 28 22 24 22 L-13 22 C-17 22 -18 18 -16 11 Z"
                fill="#FFFFFF"
                stroke="#C9CED6"
                strokeWidth="1.6"
              />
              {/* Heel counter */}
              <path d="M-14 2 C-10 2 -8 12 -9 17 L-16 17 C-17 12 -16 5 -14 2 Z" fill="#E3E6EC" />
              {/* Navy side stripe */}
              <path d="M-4 2 L4 2 L9 15 L1 15 Z" fill="#2A4870" />
              {/* Sculpted rubber midsole & toe bumper */}
              <path d="M-15 17.5 L31.5 17.5 L31.5 22 L-15 22 Z" fill="#E8EAEF" />
              <line x1="-14" y1="19.5" x2="31" y2="19.5" stroke="#CBD0D8" strokeWidth="1" />
              {/* Tongue + crisp eyelets + crossed laces */}
              <path d="M2 -3 L14 2 L11 6 L-1 3 Z" fill="#38649A" />
              <circle cx="5.5" cy="5.5" r="1.2" fill="#8C97A8" />
              <circle cx="10.5" cy="8.5" r="1.2" fill="#8C97A8" />
              <line x1="5.5" y1="5.5" x2="14.5" y2="7.5" stroke="#E4E7ED" strokeWidth="2.1" strokeLinecap="round" />
              <line x1="9.5" y1="9" x2="18.5" y2="11" stroke="#E4E7ED" strokeWidth="2.1" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* TORSO + DETAILED ZIP HOODIE + SHORTS */}
        <g transform={`translate(0, -116) rotate(${pose.torsoRot})`}>
          {/* Detailed Denim Shorts Pelvis */}
          <path d="M-32 -14 L32 -14 L34 15 Q0 25 -34 15 Z" fill="url(#denimGrad)" />
          {/* Waistband + belt loops + brass top button + fly stitch */}
          <rect x="-32.5" y="-15.5" width="65" height="8" rx="3.2" fill="#345175" />
          <rect x="-22" y="-16" width="4" height="9.5" rx="1" fill="#4C709C" />
          <rect x="18" y="-16" width="4" height="9.5" rx="1" fill="#4C709C" />
          <circle cx="3" cy="-11.5" r="2.2" fill="#E5AF2E" stroke="#9B6E18" strokeWidth="0.7" />
          <path d="M3 -7 L3 8 Q3 13 -1 15" fill="none" stroke="#D19A45" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.82" />
          {/* Curved front denim pockets with rivets */}
          <path d="M-31 -4 Q-20 -1 -16 8" fill="none" stroke="#D19A45" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.8" />
          <path d="M31 -4 Q20 -1 17 8" fill="none" stroke="#D19A45" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.8" />

          {/* Billowing back hoodie flap (subtle hero cape motion!) */}
          <path
            d={`M-28 -78 Q${-48 + pose.hoodieSway} -36 ${-39 + pose.hoodieSway * 1.35} -5 L-13 -7 Z`}
            fill="#28476E"
          />

          {/* White Woven Inner T-Shirt with soft side occlusion & ribbed collar */}
          <path d="M-18 -80 L22 -80 L24 -12 L-20 -12 Z" fill="url(#shirtWhite)" />
          <path d="M-12 -79 Q2 -68 16 -79" fill="none" stroke="#DBD8D0" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M-15 -78 L-10 -12 L-19 -12 Z" fill="#23364D" opacity="0.14" />
          <path d="M18 -78 L14 -12 L22 -12 Z" fill="#23364D" opacity="0.14" />

          {/* Open Slate-Blue Fleece Zip Hoodie Panels with rich folds */}
          <path d="M-35 -80 L-8 -80 L-10 -9 L-33 -9 Q-40 -44 -35 -80 Z" fill="url(#hoodieBlue)" />
          <path d="M12 -80 L35 -80 Q40 -44 33 -9 L14 -9 Z" fill="url(#hoodieBlue)" />
          {/* Soft fabric drape fold shadows */}
          <path d="M-28 -68 Q-24 -50 -29 -34" fill="none" stroke="#1E3858" strokeWidth="1.6" opacity="0.32" />
          <path d="M27 -65 Q23 -48 28 -30" fill="none" stroke="#1E3858" strokeWidth="1.6" opacity="0.32" />
          {/* Kangaroo pocket flaps + stitched curves */}
          <path d="M-33 -37 Q-20 -34 -12 -18 L-11 -10 L-32 -10 Z" fill="#355B87" opacity="0.45" />
          <path d="M-31 -37 Q-20 -34 -13 -19" fill="none" stroke="#1D3654" strokeWidth="1.6" opacity="0.65" />
          <path d="M32 -37 Q22 -34 15 -19" fill="none" stroke="#1D3654" strokeWidth="1.6" opacity="0.65" />
          {/* Ribbed elastic waist hem */}
          <rect x="-33.5" y="-17" width="23.5" height="8.5" rx="2.5" fill="#2B4B73" />
          <rect x="13.5" y="-17" width="20" height="8.5" rx="2.5" fill="#2B4B73" />
          <g stroke="#1C3350" strokeWidth="1" opacity="0.55">
            <line x1="-28" y1="-16" x2="-28" y2="-9" />
            <line x1="-22" y1="-16" x2="-22" y2="-9" />
            <line x1="-16" y1="-16" x2="-16" y2="-9" />
            <line x1="19" y1="-16" x2="19" y2="-9" />
            <line x1="25" y1="-16" x2="25" y2="-9" />
          </g>

          {/* Detailed metallic zipper teeth track + metal pull tab */}
          <line x1="-9.5" y1="-78" x2="-10.5" y2="-10" stroke="#D2D9E3" strokeWidth="2.4" strokeDasharray="2.2 2" />
          <line x1="13.5" y1="-78" x2="14.5" y2="-10" stroke="#D2D9E3" strokeWidth="2.4" strokeDasharray="2.2 2" />
          <rect x="-12" y="-19" width="4.4" height="6" rx="1" fill="#E3E9F0" stroke="#536378" strokeWidth="0.7" />
          <line x1="-9.8" y1="-14" x2="-11" y2="-9" stroke="#CBD4E0" strokeWidth="1.4" strokeLinecap="round" />

          {/* Sculpted Double-Layer Hood Collar & Dynamic Drawstrings with Metal Aglets */}
          <path d="M-32 -80 Q0 -99 32 -80 Q18 -68 0 -70 Q-18 -68 -32 -80 Z" fill="#325785" />
          <path d="M-24 -81 Q0 -92 24 -81" fill="none" stroke="#6F9ED1" strokeWidth="2.2" opacity="0.45" />
          <path d={`M-11 -76 Q${-13 + pose.hoodieSway * 0.25} -61 ${-12 + pose.hoodieSway * 0.4} -49`} fill="none" stroke="#F8F7F2" strokeWidth="2.6" strokeLinecap="round" />
          <rect x={-13.5 + pose.hoodieSway * 0.4} y="-50" width="3.2" height="5" rx="1" fill="#B5C0CF" />
          <path d={`M14 -76 Q${17 + pose.hoodieSway * 0.25} -61 ${16 + pose.hoodieSway * 0.4} -49`} fill="none" stroke="#F8F7F2" strokeWidth="2.6" strokeLinecap="round" />
          <rect x={14.5 + pose.hoodieSway * 0.4} y="-50" width="3.2" height="5" rx="1" fill="#B5C0CF" />

          {/* NECK & REAL 2.5D 3/4 PARALLAX HEAD */}
          <g transform={`translate(2, -88) rotate(${pose.headRot})`}>
            {/* Neck */}
            <rect x="-11" y="-14" width="22" height="24" rx="9" fill="#ECAC82" />
            <ellipse cx="0" cy="-7" rx="12" ry="6" fill="#D99367" opacity="0.38" />

            <g transform={`translate(0, ${-66 + pose.headNod * 0.4})`}>
              {/* Far Ear (tucks naturally behind head when turning forward!) */}
              <g transform={`translate(${farEarX}, 4) scale(${1 - turn * 0.25}, 1)`}>
                <ellipse cx="0" cy="0" rx="12" ry="17" fill="#E9AE84" />
                <ellipse cx="0" cy="0" rx="6" ry="9" fill="#D69066" opacity="0.55" />
              </g>

              {/* Main 2.5D Sculpted Head */}
              <path
                d="M-54 -4 C-54 -48 -32 -68 0 -68 C36 -68 56 -48 56 -4 C56 34 34 56 2 56 C-32 56 -54 34 -54 -4 Z"
                fill="url(#skinHead)"
              />

              {/* Near Ear (always crisp in front-left!) */}
              <g transform={`translate(${nearEarX}, 4)`}>
                <ellipse cx="0" cy="0" rx="13" ry="17.5" fill="#F1B78E" />
                <ellipse cx="2" cy="0" rx="6.5" ry="9.5" fill="#DF956B" opacity="0.65" />
              </g>

              {/* Rosy cheeks + cute freckles shifting with 3/4 turn */}
              <ellipse cx={nearEyeX - 4} cy="16" rx="13" ry="8" fill="#E97E6B" opacity={pose.cheekGlow * 0.52} />
              <ellipse cx={farEyeX + 2} cy="16" rx="11" ry="7.5" fill="#E97E6B" opacity={pose.cheekGlow * 0.42} />
              <g fill="#C97F58" opacity="0.48">
                <circle cx={nearEyeX + 2} cy="12" r="1.2" />
                <circle cx={nearEyeX - 4} cy="14" r="1.1" />
                <circle cx={farEyeX - 2} cy="12" r="1.1" />
              </g>

              {/* NEAR EYE */}
              <g transform={`translate(${nearEyeX}, -3)`}>
                {pose.eyeSquint > 0.6 ? (
                  <path d="M-13 4 Q0 -12 13 4" fill="none" stroke="#3C2314" strokeWidth="4.5" strokeLinecap="round" />
                ) : (
                  <g transform={`scale(${pose.eyeScale}, ${pose.eyeScale * (1 - pose.blink * 0.92)})`}>
                    <ellipse cx="0" cy="0" rx="13.5" ry="15.5" fill="#FFFFFF" stroke="#D9A079" strokeWidth="1.4" />
                    <g transform={`translate(${pose.gazeX}, ${pose.gazeY})`}>
                      <circle cx="0" cy="1" r="9.2" fill="#5D3219" />
                      <circle cx="0" cy="1" r="4.8" fill="#1F120A" />
                      <circle cx="-3.5" cy="-3" r="3" fill="#FFFFFF" />
                      <circle cx="3" cy="3.5" r="1.4" fill="#FFFFFF" opacity="0.85" />
                    </g>
                    <path d="M-13.5 -3 Q0 -19 13.5 -3" fill="none" stroke="#3B2113" strokeWidth="3.8" strokeLinecap="round" />
                  </g>
                )}
              </g>

              {/* FAR EYE (foreshortened for true 3/4 forward-facing volume!) */}
              <g transform={`translate(${farEyeX}, -3) scale(${farEyeScaleX}, 1)`}>
                {pose.eyeSquint > 0.6 ? (
                  <path d="M-13 4 Q0 -12 13 4" fill="none" stroke="#3C2314" strokeWidth="4.5" strokeLinecap="round" />
                ) : (
                  <g transform={`scale(${pose.eyeScale}, ${pose.eyeScale * (1 - pose.blink * 0.92)})`}>
                    <ellipse cx="0" cy="0" rx="13.5" ry="15.5" fill="#FFFFFF" stroke="#D9A079" strokeWidth="1.4" />
                    <g transform={`translate(${pose.gazeX}, ${pose.gazeY})`}>
                      <circle cx="0" cy="1" r="9.2" fill="#5D3219" />
                      <circle cx="0" cy="1" r="4.8" fill="#1F120A" />
                      <circle cx="-3.5" cy="-3" r="3" fill="#FFFFFF" />
                      <circle cx="3" cy="3.5" r="1.4" fill="#FFFFFF" opacity="0.85" />
                    </g>
                    <path d="M-13.5 -3 Q0 -19 13.5 -3" fill="none" stroke="#3B2113" strokeWidth="3.8" strokeLinecap="round" />
                  </g>
                )}
              </g>

              {/* Expressive Eyebrows shifting with 3/4 turn */}
              <g transform={`translate(${nearEyeX}, ${-25 + pose.browLeftY}) rotate(${pose.browLeftRot})`}>
                <path d="M-13 2 Q0 -6 13 2" fill="none" stroke="#522F1A" strokeWidth="5.8" strokeLinecap="round" />
              </g>
              <g transform={`translate(${farEyeX}, ${-25 + pose.browRightY}) rotate(${pose.browRightRot}) scale(${farEyeScaleX}, 1)`}>
                <path d="M-13 2 Q0 -6 13 2" fill="none" stroke="#522F1A" strokeWidth="5.8" strokeLinecap="round" />
              </g>

              {/* Forward-shifted Cute Button Nose */}
              <ellipse cx={noseX} cy="10" rx="8" ry="6" fill="#E9A37B" />
              <ellipse cx={noseX - 1.5} cy="8.5" rx="2.8" ry="1.8" fill="#FCE0C8" opacity="0.72" />

              {/* REAL AUDIO-SYNCED MOUTH (openness + rounded O/U vs wide E/I/A!) */}
              <g transform={`translate(${mouthX}, 26)`}>
                {pose.mouthOpen > 0.12 ? (
                  <g>
                    <path
                      d={`M${-mouthWidth} 0 Q0 ${smileCurve * 0.25} ${mouthWidth} 0 Q0 ${
                        mouthHeight + smileCurve * 0.55
                      } ${-mouthWidth} 0 Z`}
                      fill="#6D2024"
                      stroke="#4D1418"
                      strokeWidth="1.4"
                    />
                    <path
                      d={`M${-mouthWidth * 0.65} 1 L${mouthWidth * 0.65} 1 L${mouthWidth * 0.45} 4.5 Q0 6 ${
                        -mouthWidth * 0.45
                      } 4.5 Z`}
                      fill="#FFFFFF"
                    />
                    <ellipse
                      cx="0"
                      cy={Math.max(7, mouthHeight * 0.62)}
                      rx={mouthWidth * 0.48}
                      ry={Math.max(2.5, mouthHeight * 0.24)}
                      fill="#DF6B6B"
                    />
                  </g>
                ) : (
                  <path
                    d={`M${-16} 2 Q0 ${2 + smileCurve} ${16} 2`}
                    fill="none"
                    stroke="#8F4932"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                )}
              </g>

              {/* Wavy Chestnut Hair swept naturally back from moving forehead */}
              <g transform={`translate(${-turn * 6}, 0) rotate(${pose.hairLag * 0.45})`}>
                <path
                  d="M-58 -8 C-68 -40 -50 -78 -14 -86 C16 -93 52 -82 62 -46 C68 -26 62 -8 56 -2 C50 -24 38 -38 22 -42 C10 -26 -6 -22 -18 -26 C-28 -36 -42 -40 -50 -24 Z"
                  fill="url(#hairChestnut)"
                />
                <path
                  d="M-32 -60 Q-6 -32 22 -48 Q38 -36 48 -46 C38 -70 2 -80 -32 -60 Z"
                  fill="#7A4929"
                />
                <path
                  d={`M-12 -82 Q${4 + pose.hairLag} -108 26 -86 Q8 -84 -12 -82 Z`}
                  fill="#8C5633"
                  transform={`rotate(${pose.hairLag * 0.8} 6 -82)`}
                />
                <path d="M-22 -70 Q8 -80 30 -60" fill="none" stroke="#B67B52" strokeWidth="3.2" strokeLinecap="round" opacity="0.52" />

                {/* Wearable Realistic Story Hats / Helmets */}
                {hat === 'foamCrown' && (
                  <g transform="translate(2, -76)">
                    {/* Soft ambient shadow on hair under foam bubbles */}
                    <ellipse cx="0" cy="14" rx="44" ry="8" fill="#1E2D3D" opacity="0.22" />
                    <circle cx="-30" cy="8" r="14" fill="url(#bubbleCrown)" stroke="#B5D9EC" strokeWidth="1.4" />
                    <circle cx="30" cy="8" r="14" fill="url(#bubbleCrown)" stroke="#B5D9EC" strokeWidth="1.4" />
                    <circle cx="-14" cy="-2" r="16" fill="url(#bubbleCrown)" stroke="#B5D9EC" strokeWidth="1.4" />
                    <circle cx="14" cy="-2" r="16" fill="url(#bubbleCrown)" stroke="#B5D9EC" strokeWidth="1.4" />
                    <circle cx="0" cy="-14" r="20" fill="url(#bubbleCrown)" stroke="#B5D9EC" strokeWidth="1.4" />
                    {/* Glossy soap bubble specular highlights */}
                    <ellipse cx="-6" cy="-22" rx="6.5" ry="3.5" fill="#FFFFFF" opacity="0.95" transform="rotate(-24 -6 -22)" />
                    <ellipse cx="18" cy="-8" rx="4.5" ry="2.5" fill="#FFFFFF" opacity="0.9" transform="rotate(-20 18 -8)" />
                    <circle cx="-18" cy="-8" r="3" fill="#FFFFFF" opacity="0.92" />
                    <circle cx="33" cy="2" r="2.2" fill="#FFFFFF" opacity="0.88" />
                  </g>
                )}

                {hat === 'colanderHelmet' && mode === 'gercek' && (
                  <g transform="translate(3, -52) rotate(-4)">
                    {/* Cast ambient shadow grounding colander onto hair & forehead */}
                    <ellipse cx="0" cy="7" rx="58" ry="11" fill="#1E140B" opacity="0.34" />
                    {/* Left & right curved plastic side loop handles */}
                    <path
                      d="M-54 -2 C-74 -6 -76 10 -56 9"
                      fill="none"
                      stroke="#2B5E99"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-56 -1 C-69 -3 -71 7 -57 7"
                      fill="none"
                      stroke="#6BA1DE"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    <path
                      d="M54 -2 C74 -6 76 10 56 9"
                      fill="none"
                      stroke="#2B5E99"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M56 -1 C69 -3 71 7 57 7"
                      fill="none"
                      stroke="#6BA1DE"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.7"
                    />

                    {/* Main glossy cobalt-blue kitchen colander dome */}
                    <path
                      d="M-56 4 C-56 -40 -34 -64 0 -64 C34 -64 56 -40 56 4 Z"
                      fill="url(#colanderBlue)"
                      stroke="#1B3A61"
                      strokeWidth="2.4"
                    />
                    {/* Raised colander bottom base ring sitting upside-down on top! */}
                    <ellipse cx="0" cy="-61" rx="22" ry="5.5" fill="#29568C" stroke="#183457" strokeWidth="1.8" />
                    <ellipse cx="0" cy="-62" rx="16" ry="3.2" fill="#4680C4" opacity="0.65" />

                    {/* Curved sunlit glossy enamel highlight */}
                    <path
                      d="M14 -54 C30 -44 40 -26 42 -4"
                      fill="none"
                      stroke="#A8D1FC"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      opacity="0.48"
                    />
                    <path
                      d="M2 -54 C14 -45 21 -28 23 -6"
                      fill="none"
                      stroke="#DDF0FF"
                      strokeWidth="2"
                      strokeLinecap="round"
                      opacity="0.35"
                    />

                    {/* Staggered perspective drainage holes showing dark interior shadow */}
                    <g fill="#122742">
                      {/* Upper row */}
                      <ellipse cx="-20" cy="-38" rx="3.2" ry="4.5" transform="rotate(20 -20 -38)" />
                      <ellipse cx="0" cy="-42" rx="3.5" ry="4.2" />
                      <ellipse cx="20" cy="-38" rx="3.2" ry="4.5" transform="rotate(-20 20 -38)" />
                      {/* Mid row */}
                      <ellipse cx="-35" cy="-21" rx="2.8" ry="5" transform="rotate(28 -35 -21)" />
                      <ellipse cx="-14" cy="-22" rx="3.4" ry="5.2" transform="rotate(10 -14 -22)" />
                      <ellipse cx="8" cy="-22" rx="3.5" ry="5.2" transform="rotate(-6 8 -22)" />
                      <ellipse cx="29" cy="-21" rx="3" ry="5" transform="rotate(-24 29 -21)" />
                      {/* Lower row */}
                      <ellipse cx="-27" cy="-6" rx="3.2" ry="4" transform="rotate(18 -27 -6)" />
                      <ellipse cx="-4" cy="-6" rx="3.5" ry="4" />
                      <ellipse cx="19" cy="-6" rx="3.3" ry="4" transform="rotate(-14 19 -6)" />
                      <ellipse cx="40" cy="-6" rx="2.2" ry="3.8" transform="rotate(-28 40 -6)" />
                    </g>

                    {/* Thick rolled outer lip rim */}
                    <ellipse cx="0" cy="4" rx="60" ry="9.5" fill="#4D86C7" stroke="#183457" strokeWidth="2.4" />
                    <path d="M-54 1 Q0 -6 54 1" fill="none" stroke="#9FC9F7" strokeWidth="2" opacity="0.7" />
                  </g>
                )}

                {hat === 'colanderHelmet' && mode === 'abarti' && (
                  <g transform="translate(2, -52) rotate(-2)">
                    {/* Cast metallic shadow on hair & forehead */}
                    <ellipse cx="0" cy="8" rx="60" ry="11" fill="#0F1726" opacity="0.42" />

                    {/* Dramatic fluttering crimson knight plume reacting to wind! */}
                    <path
                      d={`M-4 -66 C-18 ${-108 + pose.hairLag} -64 ${-106 + pose.hoodieSway * 0.5} -84 ${-76 + pose.hoodieSway * 0.7} C-58 ${-78 + pose.hoodieSway * 0.5} -30 -74 -6 -58 Z`}
                      fill="url(#plumeRed)"
                      stroke="#5C110E"
                      strokeWidth="1.6"
                    />
                    <path
                      d={`M-6 -64 C-22 ${-95 + pose.hairLag} -54 ${-94 + pose.hoodieSway * 0.4} -68 ${-78 + pose.hoodieSway * 0.6}`}
                      fill="none"
                      stroke="#FF8D7A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      opacity="0.55"
                    />

                    {/* Sculpted forged steel dome (retaining subtle colander vents humorously!) */}
                    <path
                      d="M-58 4 C-58 -44 -34 -68 0 -68 C34 -68 58 -44 58 4 Z"
                      fill="url(#knightSteel)"
                      stroke="#263344"
                      strokeWidth="2.4"
                    />
                    {/* Central golden ridge crest arching over dome */}
                    <path
                      d="M-6 -68 L6 -68 L8 -2 L-8 -2 Z"
                      fill="url(#goldTrim)"
                      stroke="#78500C"
                      strokeWidth="1.2"
                    />
                    {/* Specular steel reflection streaks */}
                    <path d="M18 -56 C36 -44 44 -26 46 -6" fill="none" stroke="#FFFFFF" strokeWidth="4.8" strokeLinecap="round" opacity="0.52" />
                    <path d="M-40 -42 C-46 -28 -48 -14 -48 -4" fill="none" stroke="#D5E3F2" strokeWidth="2.2" strokeLinecap="round" opacity="0.35" />

                    {/* Subtle cool heroic helmet vent perforations */}
                    <g fill="#1B2636" opacity="0.82">
                      <ellipse cx="-24" cy="-34" rx="2.6" ry="5" transform="rotate(18 -24 -34)" />
                      <ellipse cx="-38" cy="-18" rx="2.2" ry="4.5" transform="rotate(26 -38 -18)" />
                      <ellipse cx="24" cy="-34" rx="2.6" ry="5" transform="rotate(-18 24 -34)" />
                      <ellipse cx="38" cy="-18" rx="2.2" ry="4.5" transform="rotate(-26 38 -18)" />
                    </g>

                    {/* Hinged steel side ear/cheek guards */}
                    <path d="M-56 -2 L-64 16 L-48 22 L-44 4 Z" fill="#6D7E94" stroke="#263344" strokeWidth="1.8" />
                    <path d="M56 -2 L64 16 L48 22 L44 4 Z" fill="#6D7E94" stroke="#263344" strokeWidth="1.8" />
                    <circle cx="-54" cy="4" r="2.8" fill="#F2C14E" stroke="#6E490A" strokeWidth="0.9" />
                    <circle cx="54" cy="4" r="2.8" fill="#F2C14E" stroke="#6E490A" strokeWidth="0.9" />

                    {/* Riveted golden brow band */}
                    <path
                      d="M-60 -2 Q0 -12 60 -2 L59 9 Q0 -1 -59 9 Z"
                      fill="url(#goldTrim)"
                      stroke="#6E490A"
                      strokeWidth="1.8"
                    />
                    <g fill="#FFF2B2" opacity="0.92">
                      <circle cx="-40" cy="2" r="2" />
                      <circle cx="-20" cy="0" r="2" />
                      <circle cx="0" cy="-1" r="2.3" />
                      <circle cx="20" cy="0" r="2" />
                      <circle cx="40" cy="2" r="2" />
                    </g>
                    {/* Tiny glowing crest star emblem above brow */}
                    <polygon points="0,-24 4,-16 12,-14 6,-8 8,0 0,-4 -8,0 -6,-8 -12,-14 -4,-16" fill="#FFE680" stroke="#9A6810" strokeWidth="1.1" />
                  </g>
                )}
              </g>
            </g>
          </g>

          {/* FRONT / NEAR ARM (smooth shoulder cap + balanced 36px/32px lengths + layered prop grip!) */}
          <g transform={`translate(-26, -72) rotate(${pose.fShoulder})`}>
            <circle cx="0" cy="0" r="11.5" fill="#6A9ACF" />
            <rect x="-10.5" y="0" width="21" height="36" rx="10" fill="url(#hoodieSleeve)" />
            {/* Raglan seam & fabric elbow crease */}
            <path d="M-8 18 Q0 22 8 17" fill="none" stroke="#1E3858" strokeWidth="1.3" opacity="0.45" />
            <g transform={`translate(0, 34) rotate(${pose.fElbow})`}>
              <circle cx="0" cy="0" r="9.5" fill="#4672A6" />
              <rect x="-9" y="0" width="18" height="31" rx="8.5" fill="url(#hoodieSleeve)" />
              {/* Ribbed knit cuff */}
              <rect x="-9.6" y="24" width="19.2" height="8" rx="3" fill="#2A496F" />
              <g stroke="#182C45" strokeWidth="1" opacity="0.55">
                <line x1="-5" y1="25" x2="-5" y2="31" />
                <line x1="0" y1="25" x2="0" y2="31" />
                <line x1="5" y1="25" x2="5" y2="31" />
              </g>
              <g transform={`translate(0, 33) rotate(${pose.fWrist})`}>
                {renderPropBehindFingers(propLeft)}
                <circle cx="0" cy="6" r="10.5" fill="url(#skinHead)" />
                {/* Curled grip thumb/fingers layered ON TOP of handle! */}
                <ellipse cx="3" cy="8" rx="7" ry="4.5" fill="#F2BE99" />
                {renderPropInFrontOfHand(propLeft)}
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
