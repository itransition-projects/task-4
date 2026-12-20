import { motion } from 'motion/react';

export type PcMood = 'idle' | 'shaking' | 'win' | 'lose' | 'draw';

export interface LivingPcSpriteProps {
  mood?: PcMood;

  topLabel?: string;

  customMoveLabel?: string;
  className?: string;
}

export function LivingPcSprite({
  mood = 'idle',
  topLabel = '',
  customMoveLabel,
  className,
}: LivingPcSpriteProps) {
  const cleanCustomMove = customMoveLabel?.trim();
  const hasCustomMove = Boolean(cleanCustomMove);
  const customMoveFontSize =
    cleanCustomMove && cleanCustomMove.length > 10
      ? 30
      : cleanCustomMove && cleanCustomMove.length > 7
        ? 38
        : 46;

  const isRedAlert = mood === 'lose' || mood === 'shaking';
  const accentColor =
    mood === 'lose'
      ? '#ff2a55'
      : mood === 'win'
        ? '#00ff88'
        : mood === 'draw'
          ? '#ffd166'
          : '#00ff88';

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Living tilted computer on a desk"
    >
      <defs>

        <linearGradient id="pc-desk-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#351624" />
          <stop offset="50%" stopColor="#1e1524" />
          <stop offset="100%" stopColor="#112b24" />
        </linearGradient>

        <linearGradient id="pc-desk-edge" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff2a55" />
          <stop offset="50%" stopColor="#26172a" />
          <stop offset="100%" stopColor="#00ff88" />
        </linearGradient>

        <linearGradient id="pc-chassis-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#39324a" />
          <stop offset="55%" stopColor="#221d30" />
          <stop offset="100%" stopColor="#151221" />
        </linearGradient>

        <linearGradient id="pc-housing-side" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a2438" />
          <stop offset="100%" stopColor="#120f1c" />
        </linearGradient>

        <radialGradient id="pc-screen-bg" cx="50%" cy="48%" r="65%">
          <stop offset="0%" stopColor={isRedAlert ? '#3a0b1a' : '#093428'} />
          <stop offset="100%" stopColor="#050b0e" />
        </radialGradient>

        <pattern id="pc-scanlines" width="4" height="6" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#000000" fillOpacity="0.24" />
        </pattern>

        <filter id="pc-neon-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g>

        <polygon
          points="75,575 1525,575 1600,900 0,900"
          fill="url(#pc-desk-top)"
          stroke="#09060d"
          strokeWidth="3"
        />

        <line
          x1="88"
          y1="577"
          x2="1512"
          y2="577"
          stroke="url(#pc-desk-edge)"
          strokeWidth="4"
          opacity="0.75"
        />

        <polygon
          points="360,602 1240,602 1355,865 245,865"
          fill="#110d19"
          stroke="#ff2a55"
          strokeOpacity="0.45"
          strokeWidth="2.5"
        />

        <ellipse cx="772" cy="614" rx="255" ry="42" fill="#040208" opacity="0.65" />
      </g>

      <g transform="translate(155, 650)">
        <ellipse cx="42" cy="86" rx="40" ry="12" fill="#050309" opacity="0.55" />

        <path
          d="M 74 26 C 98 26, 98 66, 74 66"
          fill="none"
          stroke="#ff2a55"
          strokeWidth="9"
          strokeLinecap="round"
        />

        <rect x="10" y="12" width="64" height="72" rx="10" fill="#261224" stroke="#ff2a55" strokeWidth="2.5" />
        <ellipse cx="42" cy="14" rx="31" ry="8" fill="#441c2f" stroke="#ff2a55" strokeWidth="2" />

        <polygon points="44,30 32,52 43,52 38,70 54,46 43,46" fill="#00ff88" />
      </g>

      <g transform="translate(1055, 738) rotate(8)">
        <polygon
          points="0,0 310,0 330,72 -18,72"
          fill="#1c1629"
          stroke="#00ff88"
          strokeWidth="2"
        />

        <g fill="#2f2542" stroke="#00ff88" strokeOpacity="0.45" strokeWidth="1">
          <rect x="14" y="10" width="26" height="14" rx="2" />
          <rect x="46" y="10" width="26" height="14" rx="2" />
          <rect x="78" y="10" width="26" height="14" rx="2" />
          <rect x="110" y="10" width="26" height="14" rx="2" />
          <rect x="142" y="10" width="26" height="14" rx="2" />
          <rect x="174" y="10" width="26" height="14" rx="2" />
          <rect x="206" y="10" width="26" height="14" rx="2" />
          <rect x="238" y="10" width="56" height="14" rx="2" fill="#ff2a55" fillOpacity="0.65" />

          <rect x="10" y="29" width="36" height="14" rx="2" />
          <rect x="52" y="29" width="26" height="14" rx="2" />
          <rect x="84" y="29" width="26" height="14" rx="2" />
          <rect x="116" y="29" width="26" height="14" rx="2" />
          <rect x="148" y="29" width="26" height="14" rx="2" />
          <rect x="180" y="29" width="26" height="14" rx="2" />
          <rect x="212" y="29" width="26" height="14" rx="2" />
          <rect x="244" y="29" width="52" height="14" rx="2" />

          <rect x="16" y="48" width="50" height="14" rx="2" />
          <rect x="74" y="48" width="140" height="14" rx="2" fill="#00ff88" fillOpacity="0.32" />
          <rect x="222" y="48" width="76" height="14" rx="2" />
        </g>
      </g>

      <g transform="translate(1315, 650) rotate(-14)">
        <rect x="0" y="0" width="58" height="22" rx="4" fill="#231c33" stroke="#00ff88" strokeWidth="2" />
        <rect x="58" y="4" width="16" height="14" rx="1" fill="#94a3b8" />
        <circle cx="14" cy="11" r="3" fill="#ff2a55" />
      </g>

      <g transform="translate(770, 485) scale(0.76) translate(-770, -560)">
        <motion.g
          style={{ originX: '760px', originY: '620px' }}
          animate={
            mood === 'shaking'
              ? { rotate: [-8.5, -5.5, -9.5, -6.5, -8], y: [0, -8, 2, -6, 0] }
              : { rotate: [-7.5, -6.5, -7.5], y: [0, -4, 0] }
          }
          transition={
            mood === 'shaking'
              ? { duration: 0.45, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
        >

        <g>
          <polygon
            points="595,675 945,675 980,715 560,715"
            fill="#171324"
            stroke="#3f3654"
            strokeWidth="3"
          />
          <rect x="720" y="615" width="100" height="65" rx="8" fill="#1e182e" stroke="#453b5c" strokeWidth="2.5" />
        </g>

        <polygon
          points="1038,236 1112,268 1094,598 1024,625"
          fill="url(#pc-housing-side)"
          stroke="#0d0a14"
          strokeWidth="3"
        />

        <g stroke="#00ff88" strokeOpacity="0.4" strokeWidth="3.5" strokeLinecap="round">
          <line x1="1055" y1="305" x2="1096" y2="322" />
          <line x1="1054" y1="328" x2="1095" y2="345" />
          <line x1="1053" y1="351" x2="1094" y2="368" />
          <line x1="1052" y1="374" x2="1093" y2="391" />
        </g>

        <g transform="translate(1042, 485)">
          <ellipse cx="24" cy="24" rx="22" ry="28" fill="#120e1c" stroke="#ff2a55" strokeWidth="4" />
          <ellipse cx="24" cy="24" rx="11" ry="15" fill="#00ff88" opacity="0.85" filter="url(#pc-neon-glow)" />
        </g>

        <polygon
          points="460,224 532,196 1112,268 1038,236"
          fill="#2f2840"
          stroke="#0d0a14"
          strokeWidth="2.5"
        />

        <rect
          x="456"
          y="222"
          width="584"
          height="408"
          rx="28"
          fill="url(#pc-chassis-grad)"
          stroke="#4c4266"
          strokeWidth="4"
        />

        <rect
          x="484"
          y="250"
          width="528"
          height="324"
          rx="18"
          fill="#0c0a14"
          stroke="#272038"
          strokeWidth="3"
        />

        <rect
          x="498"
          y="264"
          width="500"
          height="296"
          rx="12"
          fill="url(#pc-screen-bg)"
          stroke={accentColor}
          strokeOpacity="0.6"
          strokeWidth="2.5"
        />

        <rect x="498" y="264" width="500" height="296" rx="12" fill="url(#pc-scanlines)" />

        {cleanCustomMove && (
          <motion.g
            animate={{ opacity: [0, 1], y: [-8, 0] }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            filter="url(#pc-neon-glow)"
          >
            <text
              x="748"
              y="334"
              textAnchor="middle"
              fill={accentColor}
              fontFamily="'Russo One', monospace"
              fontSize={customMoveFontSize}
              fontWeight="800"
              letterSpacing="3"
            >
              {cleanCustomMove.slice(0, 14).toUpperCase()}
            </text>
            <line
              x1="578"
              y1="356"
              x2="918"
              y2="356"
              stroke={accentColor}
              strokeOpacity="0.45"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </motion.g>
        )}

        <g transform="translate(748, 420)">
          <motion.g
            animate={
              hasCustomMove
                ? { scale: 0.56, y: 54 }
                : { scale: 1, y: 0 }
            }
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <g transform="translate(-748, -420)" filter="url(#pc-neon-glow)">
          {mood === 'idle' && (
            <g>

              <rect x="615" y="345" width="76" height="62" rx="14" fill="#00ff88" />
              <rect x="805" y="345" width="76" height="62" rx="14" fill="#00ff88" />

              <polygon points="605,335 700,355 700,335" fill="#07221b" />
              <polygon points="890,335 795,355 795,335" fill="#07221b" />

              <path
                d="M 675 468 Q 748 504 822 462"
                fill="none"
                stroke="#00ff88"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
          )}

          {mood === 'shaking' && (
            <g>

              <polyline
                points="618,348 688,378 618,408"
                fill="none"
                stroke="#ff2a55"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="878,348 808,378 878,408"
                fill="none"
                stroke="#ff2a55"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <polyline
                points="655,472 686,456 717,474 748,456 779,474 810,456 841,472"
                fill="none"
                stroke="#00ff88"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {mood === 'win' && (
            <g>

              <path
                d="M 612 394 Q 652 332 692 394"
                fill="none"
                stroke="#00ff88"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 804 394 Q 844 332 884 394"
                fill="none"
                stroke="#00ff88"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 658 452 Q 748 522 838 452 Z"
                fill="#00ff88"
                fillOpacity="0.25"
                stroke="#00ff88"
                strokeWidth="9"
                strokeLinejoin="round"
              />
            </g>
          )}

          {mood === 'lose' && (
            <g>

              <g stroke="#ff2a55" strokeWidth="14" strokeLinecap="round">
                <line x1="622" y1="344" x2="682" y2="404" />
                <line x1="682" y1="344" x2="622" y2="404" />
                <line x1="814" y1="344" x2="874" y2="404" />
                <line x1="874" y1="344" x2="814" y2="404" />
              </g>
              <path
                d="M 672 492 Q 748 446 824 492"
                fill="none"
                stroke="#ff2a55"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
          )}

          {mood === 'draw' && (
            <g>

              <line x1="614" y1="378" x2="692" y2="378" stroke="#ffd166" strokeWidth="14" strokeLinecap="round" />
              <line x1="804" y1="378" x2="882" y2="378" stroke="#ffd166" strokeWidth="14" strokeLinecap="round" />
              <line x1="688" y1="472" x2="808" y2="472" stroke="#ffd166" strokeWidth="10" strokeLinecap="round" />
            </g>
          )}
            </g>
          </motion.g>
        </g>

        <polygon
          points="512,272 640,272 558,550 512,550"
          fill="#ffffff"
          opacity="0.06"
        />

        <g transform="translate(495, 588)">
          <circle cx="24" cy="14" r="7" fill={isRedAlert ? '#ff2a55' : '#00ff88'} filter="url(#pc-neon-glow)" />
          <rect x="46" y="8" width="24" height="12" rx="3" fill="#2e2740" stroke="#534770" strokeWidth="1.5" />
          <rect x="78" y="8" width="24" height="12" rx="3" fill="#2e2740" stroke="#534770" strokeWidth="1.5" />

          <rect x="415" y="2" width="84" height="24" rx="4" fill="#ff2a55" opacity="0.88" transform="rotate(-3 415 2)" />
          <text
            x="457"
            y="18"
            textAnchor="middle"
            fill="#19050b"
            fontFamily="monospace"
            fontSize="11"
            fontWeight="800"
            transform="rotate(-3 415 2)"
          >
            LIVE-AI
          </text>
        </g>

        <motion.g
          stroke="#00ff88"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
          filter="url(#pc-neon-glow)"
          animate={{ opacity: [0.2, 1, 0.15, 0.9, 0.2] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          <polyline points="432,330 454,316 444,302 462,286" />
          <polyline points="1062,250 1084,234 1076,220 1102,206" stroke="#ff2a55" />
        </motion.g>

        <g transform="translate(534, 134)">

          <rect x="64" y="68" width="16" height="26" rx="2" fill="#251f36" stroke="#4f446b" strokeWidth="2" />
          <rect x="348" y="68" width="16" height="26" rx="2" fill="#251f36" stroke="#4f446b" strokeWidth="2" />

          <rect
            x="0"
            y="0"
            width="428"
            height="74"
            rx="14"
            fill="#140f20"
            stroke="#00ff88"
            strokeWidth="3.5"
            filter="url(#pc-neon-glow)"
          />
          <rect
            x="8"
            y="8"
            width="412"
            height="58"
            rx="9"
            fill="#0a0812"
            stroke="#ff2a55"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeDasharray={topLabel ? undefined : '8 6'}
          />

          <circle cx="20" cy="20" r="3" fill="#ff2a55" />
          <circle cx="408" cy="20" r="3" fill="#ff2a55" />
          <circle cx="20" cy="54" r="3" fill="#00ff88" />
          <circle cx="408" cy="54" r="3" fill="#00ff88" />

          {topLabel &&
            (() => {
              const lines = topLabel.split('\n');
              if (lines.length > 1) {
                return (
                  <g>
                    <text
                      x="214"
                      y="32"
                      textAnchor="middle"
                      fill="#00ff88"
                      fontFamily="'Russo One', system-ui, sans-serif"
                      fontSize="20"
                      letterSpacing="3"
                    >
                      {lines[0]}
                    </text>
                    <text
                      x="214"
                      y="54"
                      textAnchor="middle"
                      fill="#eafff4"
                      fontFamily="'JetBrains Mono', monospace"
                      fontSize="16"
                      fontWeight="700"
                      letterSpacing="0.8"
                    >
                      {lines[1]}
                    </text>
                  </g>
                );
              }
              return (
                <text
                  x="214"
                  y="47"
                  textAnchor="middle"
                  fill="#eafff4"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  fontSize="28"
                  fontWeight="800"
                  letterSpacing="2"
                >
                  {topLabel}
                </text>
              );
            })()}
        </g>
        </motion.g>
      </g>
    </svg>
  );
}
