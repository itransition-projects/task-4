import { motion } from 'motion/react';
import type { HandPose } from '../pc/PcHandSprite';
import { NotepadCustomPose } from './NotepadCustomPose';

export type HandVisibility = 'hidden' | 'peek' | 'visible';

export interface PlayerHandSpriteProps {
  pose?: HandPose;

  visibility?: HandVisibility;

  moveLabel?: string;

  isWriting?: boolean;
  className?: string;
}

const SKIN_STROKE = '#6e3527';
const CREASE = '#9a5442';

interface FingerProps {
  x: number;
  y: number;
  angle: number;
  length: number;
  baseWidth: number;
  tipWidth: number;
  nail?: boolean;
}

function Finger({ x, y, angle, length, baseWidth, tipWidth, nail = true }: FingerProps) {
  const b = baseWidth / 2;
  const t = tipWidth / 2;
  const L = length;
  const mid = (b + t) / 2;

  const outline = [
    `M 0 ${-b}`,
    `C ${L * 0.35} ${-b - 1.5}, ${L * 0.65} ${-mid - 1}, ${L - t} ${-t}`,
    `A ${t} ${t} 0 0 1 ${L - t} ${t}`,
    `C ${L * 0.65} ${mid + 1}, ${L * 0.35} ${b + 1.5}, 0 ${b}`,
    'Z',
  ].join(' ');

  const halfAt = (p: number) => b + (t - b) * p;
  const j1 = L * 0.4;
  const j2 = L * 0.7;
  const w1 = halfAt(0.4) * 0.55;
  const w2 = halfAt(0.7) * 0.5;

  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={outline} fill="url(#plh-skin)" stroke={SKIN_STROKE} strokeWidth="2.6" strokeLinejoin="round" />
      <path
        d={`M ${L * 0.08} ${-b * 0.55} Q ${L * 0.5} ${-mid * 0.75} ${L - t * 1.6} ${-t * 0.5}`}
        fill="none"
        stroke="#ffd9c4"
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path d={`M ${j1} ${-w1} Q ${j1 + 4} 0 ${j1} ${w1}`} fill="none" stroke={CREASE} strokeWidth="2" strokeLinecap="round" />
      <path d={`M ${j2} ${-w2} Q ${j2 + 3} 0 ${j2} ${w2}`} fill="none" stroke={CREASE} strokeWidth="1.8" strokeLinecap="round" />
      {nail && (
        <rect
          x={L - t * 2.25}
          y={-t * 0.62}
          width={t * 1.85}
          height={t * 1.24}
          rx={t * 0.6}
          fill="#f8d3c0"
          stroke="#c98a74"
          strokeWidth="1.4"
        />
      )}
    </g>
  );
}

interface CurledFingerProps {
  y0: number;
  y1: number;
  front: number;
}

function CurledFinger({ y0, y1, front }: CurledFingerProps) {
  const r = (y1 - y0) / 2;
  const cy = (y0 + y1) / 2;
  const joint = front - r - 16;
  return (
    <g>
      <path
        d={`M 96 ${y0} L ${front - r} ${y0} A ${r} ${r} 0 0 1 ${front - r} ${y1} L 96 ${y1} Z`}
        fill="url(#plh-skin)"
        stroke={SKIN_STROKE}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      <path
        d={`M 104 ${y1 - 4} L ${front - r} ${y1 - 4} A ${r - 4} ${r - 4} 0 0 0 ${front - 6} ${cy + 2}`}
        fill="none"
        stroke="#a65e49"
        strokeOpacity="0.55"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <path
        d={`M 108 ${y0 + 6} L ${front - r - 4} ${y0 + 6}`}
        stroke="#ffd9c4"
        strokeOpacity="0.6"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d={`M ${joint} ${y0 + 7} Q ${joint + 5} ${cy} ${joint} ${y1 - 7}`}
        fill="none"
        stroke={CREASE}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

const FIST_FINGERS: CurledFingerProps[] = [
  { y0: 37, y1: 71, front: 162 },
  { y0: 3, y1: 42, front: 177 },
  { y0: -35, y1: 8, front: 184 },
  { y0: -71, y1: -30, front: 177 },
];

function BackOfHand({ accent }: { accent: string }) {
  return (
    <g>
      <path
        d="M -4 -50
           C 30 -58, 72 -74, 116 -70
           C 128 -44, 131 22, 120 72
           C 84 82, 40 74, -4 54
           Z"
        fill="url(#plh-skin)"
        stroke={SKIN_STROKE}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      <g fill="#ffd9c4" opacity="0.5">
        <ellipse cx="114" cy="-50" rx="7" ry="10" />
        <ellipse cx="119" cy="-14" rx="7" ry="11" />
        <ellipse cx="118" cy="22" rx="6" ry="10" />
        <ellipse cx="112" cy="54" rx="5" ry="8" />
      </g>

      <g fill="none" stroke={CREASE} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round">
        <path d="M 20 -30 Q 64 -40 100 -48" />
        <path d="M 24 -6 Q 66 -10 104 -14" />
        <path d="M 22 18 Q 64 20 102 22" />
      </g>

      <path
        d="M 116 -70 C 128 -44, 131 22, 120 72"
        fill="none"
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="2"
      />
    </g>
  );
}

function FistPose({ accent }: { accent: string }) {
  return (
    <g>
      {FIST_FINGERS.map((f) => (
        <CurledFinger key={f.y0} {...f} />
      ))}
      <BackOfHand accent={accent} />

      <path
        d="M 26 -46
           C 46 -86, 118 -92, 150 -72
           C 168 -60, 162 -38, 140 -38
           C 108 -38, 70 -34, 34 -24
           Z"
        fill="url(#plh-skin)"
        stroke={SKIN_STROKE}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path d="M 52 -66 Q 96 -84 136 -76" fill="none" stroke="#ffd9c4" strokeOpacity="0.6" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 104 -80 Q 108 -62 104 -42" fill="none" stroke={CREASE} strokeWidth="2" strokeLinecap="round" />

      <path
        d="M 132 -76 C 146 -78, 158 -70, 156 -58 C 150 -52, 138 -54, 132 -62 Z"
        fill="#f8d3c0"
        stroke="#c98a74"
        strokeWidth="1.4"
      />
    </g>
  );
}

function PaperPose({ accent }: { accent: string }) {
  return (
    <g>
      <Finger x={104} y={48} angle={24} length={100} baseWidth={30} tipWidth={22} />
      <Finger x={112} y={17} angle={9} length={128} baseWidth={34} tipWidth={25} />
      <Finger x={114} y={-17} angle={-5} length={140} baseWidth={36} tipWidth={27} />
      <Finger x={108} y={-50} angle={-19} length={128} baseWidth={34} tipWidth={26} />
      <Finger x={40} y={-46} angle={-60} length={92} baseWidth={42} tipWidth={30} />
      <BackOfHand accent={accent} />
    </g>
  );
}

function ScissorsPose({ accent }: { accent: string }) {
  return (
    <g>

      <CurledFinger y0={37} y1={71} front={160} />
      <CurledFinger y0={3} y1={42} front={174} />

      <Finger x={114} y={-16} angle={8} length={142} baseWidth={36} tipWidth={27} />
      <Finger x={108} y={-50} angle={-24} length={134} baseWidth={34} tipWidth={26} />
      <BackOfHand accent={accent} />
    </g>
  );
}

function HandshakePose({ accent }: { accent: string }) {
  return (
    <g>
      <Finger x={106} y={46} angle={8} length={108} baseWidth={30} tipWidth={23} />
      <Finger x={112} y={15} angle={3} length={130} baseWidth={34} tipWidth={25} />
      <Finger x={114} y={-17} angle={0} length={140} baseWidth={36} tipWidth={27} />
      <Finger x={110} y={-50} angle={-3} length={132} baseWidth={34} tipWidth={26} />
      <Finger x={46} y={-48} angle={-46} length={90} baseWidth={42} tipWidth={30} />
      <BackOfHand accent={accent} />
    </g>
  );
}

function Forearm() {
  return (
    <g>

      <path
        d="M 6 -50
           C -100 -58, -320 -92, -780 -160
           L -780 180
           C -320 116, -100 66, 6 54
           Z"
        fill="url(#plh-arm)"
        stroke={SKIN_STROKE}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      <path d="M -40 -48 Q -70 -56 -120 -62" fill="none" stroke="#ffd9c4" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" />

      <path
        d="M -113 -64 Q -104 0 -113 73 C -99 75, -83 71, -69 66 Q -60 0 -69 -58 C -83 -61, -99 -65, -113 -64 Z"
        fill="#17111f"
        stroke="#2d2340"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <g stroke="#2d2340" strokeWidth="1.6">
        <line x1="-107" y1="-48" x2="-71" y2="-48" />
        <line x1="-105" y1="48" x2="-71" y2="48" />
      </g>

      <rect x="-118" y="-30" width="56" height="58" rx="13" fill="#231a32" stroke="#00ff88" strokeWidth="2.6" />
      <rect x="-111" y="-23" width="42" height="44" rx="8" fill="#061a15" />
      <text x="-90" y="4" textAnchor="middle" fill="#00ff88" fontFamily="monospace" fontSize="13" fontWeight="800" filter="url(#plh-glow)">
        VS
      </text>
      <rect x="-63" y="-7" width="6" height="12" rx="2" fill="#ff2a55" />

      <path
        d="M -168 -72
           C -330 -100, -540 -134, -800 -176
           L -800 200
           C -540 150, -330 118, -168 84
           Z"
        fill="url(#plh-sleeve)"
        stroke="#0b0710"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <g fill="none" stroke="#0e0914" strokeWidth="5" strokeLinecap="round" opacity="0.7">
        <path d="M -260 -84 Q -248 0 -270 96" />
        <path d="M -390 -104 Q -372 10 -400 122" />
      </g>

      <path
        d="M -150 -72 Q -138 6 -150 86 L -192 92 Q -180 6 -192 -78 Z"
        fill="#2c1c3a"
        stroke="#0b0710"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g stroke="#1a1024" strokeWidth="2">
        <line x1="-160" y1="-62" x2="-182" y2="-64" />
        <line x1="-156" y1="-30" x2="-178" y2="-31" />
        <line x1="-155" y1="6" x2="-177" y2="6" />
        <line x1="-156" y1="42" x2="-178" y2="44" />
        <line x1="-160" y1="74" x2="-182" y2="78" />
      </g>

      <path d="M -192 -78 C -360 -106, -560 -140, -800 -176" fill="none" stroke="#ff2a55" strokeWidth="4" strokeOpacity="0.9" />
      <path d="M 6 -50 C -40 -54, -100 -60, -150 -70" fill="none" stroke="#ff2a55" strokeOpacity="0.5" strokeWidth="2" />
    </g>
  );
}

export function PlayerHandSprite({
  pose = 'idle',
  visibility = 'visible',
  moveLabel,
  isWriting = false,
  className,
}: PlayerHandSpriteProps) {
  const isShaking = visibility === 'visible' && pose === 'shake';
  const isHandshake = visibility === 'visible' && pose === 'handshake';
  const isWritingActive = visibility === 'visible' && isWriting;

  const accent =
    pose === 'rock' || pose === 'scissors' ? '#ff2a55' : pose === 'handshake' ? '#ffd166' : '#00ff88';

  const armAnimate =
    visibility === 'hidden'
      ? { x: -720, y: 460, rotate: -14 }
      : visibility === 'peek'
        ? { x: -340, y: 215, rotate: -6 }
        : isWritingActive
          ? { x: 0, y: [0, -4, 1, -3, 0], rotate: -2 }
          : isShaking
            ? { x: 0, y: [0, -46, 14, -42, 12, 0], rotate: [0, -4, 2, -4, 2, 0] }
            : isHandshake
              ? { x: 120, y: -24, rotate: 0 }
              : { x: 0, y: [0, -6, 0], rotate: [0, -0.8, 0] };

  const armTransition =
    visibility === 'hidden'
      ? { duration: 0.42, ease: 'easeInOut' as const }
      : visibility === 'peek'
        ? { duration: 0.28, ease: 'easeOut' as const }
        : isWritingActive
          ? {
              x: { duration: 0.28, ease: 'easeOut' as const },
              y: { duration: 0.55, repeat: Infinity, ease: 'easeInOut' as const },
              rotate: { duration: 0.28, ease: 'easeOut' as const },
            }
          : isShaking
            ? {
                x: { duration: 0.28, ease: 'easeOut' as const },
                y: { duration: 0.55, repeat: Infinity, ease: 'easeInOut' as const },
                rotate: { duration: 0.55, repeat: Infinity, ease: 'easeInOut' as const },
              }
            : isHandshake
              ? { duration: 0.45, ease: 'easeOut' as const }
              : {
                  x: { duration: 0.3, ease: 'easeOut' as const },
                  y: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const },
                  rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const },
                };

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`First-person player hand in ${pose} pose`}
    >
      <defs>
        <linearGradient id="plh-skin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8c7ab" />
          <stop offset="55%" stopColor="#e2a083" />
          <stop offset="100%" stopColor="#bf7760" />
        </linearGradient>
        <linearGradient id="plh-arm" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f1b99c" />
          <stop offset="60%" stopColor="#d48f73" />
          <stop offset="100%" stopColor="#a8634f" />
        </linearGradient>
        <linearGradient id="plh-sleeve" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3d2550" />
          <stop offset="50%" stopColor="#261737" />
          <stop offset="100%" stopColor="#140b1e" />
        </linearGradient>
        <filter id="plh-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="plh-rim" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="3" dy="-2" stdDeviation="1.5" floodColor="#00ff88" floodOpacity="0.55" />
          <feDropShadow dx="-2" dy="-3" stdDeviation="1.5" floodColor="#ff2a55" floodOpacity="0.4" />
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#000000" floodOpacity="0.45" />
        </filter>
      </defs>

      <motion.g
        style={{ originX: '150px', originY: '1000px' }}
        animate={armAnimate}
        transition={armTransition}
      >
        <g transform="translate(482 748) rotate(-26) scale(1.22)" filter="url(#plh-rim)">
          <Forearm />
          {(pose === 'idle' || pose === 'shake' || pose === 'rock') && <FistPose accent={accent} />}
          {pose === 'paper' && <PaperPose accent={accent} />}
          {pose === 'scissors' && <ScissorsPose accent={accent} />}
          {pose === 'handshake' && <HandshakePose accent={accent} />}
          {pose === 'custom' && (
            <NotepadCustomPose
              accent={accent}
              moveLabel={moveLabel}
              isWriting={isWritingActive}
            />
          )}

          {isShaking && (
            <g stroke="#ffffff" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round">
              <line x1="60" y1="-120" x2="120" y2="-120" />
              <line x1="80" y1="-140" x2="150" y2="-140" />
              <line x1="70" y1="110" x2="130" y2="110" />
            </g>
          )}
        </g>
      </motion.g>
    </svg>
  );
}
