import { motion } from 'motion/react';

export interface MenuRoomBackgroundProps {
  className?: string;
}

const MENU_DUST = [
  { id: 'md1', cx: 1240, cy: 250, r: 2.4, delay: 0.2, dur: 5.4 },
  { id: 'md2', cx: 1120, cy: 330, r: 2.0, delay: 1.4, dur: 6.2 },
  { id: 'md3', cx: 990, cy: 410, r: 2.6, delay: 0.8, dur: 5.0 },
  { id: 'md4', cx: 1320, cy: 370, r: 1.9, delay: 2.0, dur: 6.6 },
  { id: 'md5', cx: 880, cy: 465, r: 2.2, delay: 1.1, dur: 5.7 },
] as const;

export function MenuRoomBackground({ className }: MenuRoomBackgroundProps) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Wide corner view of the neon game room with a blinking tilted PC"
    >
      <defs>

        <linearGradient id="mrb-left-wall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#52081a" />
          <stop offset="55%" stopColor="#2a0a1b" />
          <stop offset="100%" stopColor="#140814" />
        </linearGradient>

        <linearGradient id="mrb-right-wall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#131922" />
          <stop offset="45%" stopColor="#0c2f25" />
          <stop offset="100%" stopColor="#053d2a" />
        </linearGradient>

        <linearGradient id="mrb-ceiling" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#290611" />
          <stop offset="55%" stopColor="#120b17" />
          <stop offset="100%" stopColor="#06241a" />
        </linearGradient>

        <linearGradient id="mrb-floor" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#160711" />
          <stop offset="55%" stopColor="#0d0914" />
          <stop offset="100%" stopColor="#061914" />
        </linearGradient>

        <radialGradient id="mrb-red-glow" cx="16%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#ff2247" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#ff1744" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ff1744" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="mrb-green-glow" cx="84%" cy="38%" r="52%">
          <stop offset="0%" stopColor="#00ff88" stopOpacity="0.52" />
          <stop offset="50%" stopColor="#00e676" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#00e676" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="mrb-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#061c24" />
          <stop offset="55%" stopColor="#0b4036" />
          <stop offset="100%" stopColor="#17b56a" />
        </linearGradient>

        <linearGradient id="mrb-beam" x1="100%" y1="15%" x2="0%" y2="85%">
          <stop offset="0%" stopColor="#3dff9e" stopOpacity="0.26" />
          <stop offset="55%" stopColor="#00ff88" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#00ff88" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="mrb-desk" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2c1424" />
          <stop offset="55%" stopColor="#1a1324" />
          <stop offset="100%" stopColor="#0d241f" />
        </linearGradient>

        <linearGradient id="mrb-pc-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3d3552" />
          <stop offset="60%" stopColor="#211c30" />
          <stop offset="100%" stopColor="#120f1c" />
        </linearGradient>

        <radialGradient id="mrb-screen-bg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#0a3b2c" />
          <stop offset="100%" stopColor="#040a0d" />
        </radialGradient>

        <pattern id="mrb-grid" width="72" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M 72 0 L 0 0 0 40"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.04"
            strokeWidth="1"
          />
        </pattern>

        <pattern id="mrb-scan" width="4" height="5" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#000000" fillOpacity="0.28" />
        </pattern>

        <filter id="mrb-neon" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <polygon points="0,0 620,125 620,660 0,835" fill="url(#mrb-left-wall)" />
      <polygon points="0,0 620,125 620,660 0,835" fill="url(#mrb-grid)" />

      <polygon points="620,125 1600,32 1600,765 620,660" fill="url(#mrb-right-wall)" />
      <polygon points="620,125 1600,32 1600,765 620,660" fill="url(#mrb-grid)" />

      <polygon points="0,0 1600,0 1600,32 620,125" fill="url(#mrb-ceiling)" />

      <polygon points="0,835 620,660 1600,765 1600,900 0,900" fill="url(#mrb-floor)" />

      <polygon points="620,660 1600,765 1520,900 320,900" fill="#00ff88" opacity="0.045" />

      <g stroke="#06030a" strokeOpacity="0.6" strokeWidth="3">
        <line x1="620" y1="125" x2="620" y2="660" />
        <line x1="0" y1="835" x2="620" y2="660" />
        <line x1="620" y1="660" x2="1600" y2="765" />
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#mrb-red-glow)" />
      <rect x="0" y="0" width="1600" height="900" fill="url(#mrb-green-glow)" />

      <g filter="url(#mrb-neon)">
        <line x1="35" y1="16" x2="605" y2="128" stroke="#ff2a55" strokeWidth="5" strokeLinecap="round" />
        <line x1="635" y1="128" x2="1560" y2="42" stroke="#00ff88" strokeWidth="5" strokeLinecap="round" />
      </g>

      <g opacity="0.72">

        <polygon points="562,155 588,158 588,658 562,664" fill="#180812" stroke="#3c1122" strokeWidth="2" />
        <motion.line
          x1="575"
          y1="175"
          x2="575"
          y2="646"
          stroke="#ff2a55"
          strokeWidth="7"
          strokeLinecap="round"
          filter="url(#mrb-neon)"
          animate={{ opacity: [0.65, 1, 0.72, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />

        <polygon
          points="120,165 268,195 268,378 120,362"
          fill="#1a0918"
          stroke="#ff355e"
          strokeWidth="2.5"
        />
        <circle cx="194" cy="252" r="32" fill="#ff2a55" opacity="0.8" />
        <line x1="145" y1="305" x2="245" y2="318" stroke="#00ff88" strokeWidth="1.8" opacity="0.65" />
        <line x1="145" y1="326" x2="245" y2="340" stroke="#00ff88" strokeWidth="1.8" opacity="0.55" />

        <polygon points="315,372 525,405 525,420 315,390" fill="#281427" stroke="#ff355e" strokeWidth="1.8" />
        <rect x="342" y="330" width="16" height="46" rx="2" fill="#ff2a55" />
        <rect x="362" y="324" width="17" height="54" rx="2" fill="#00d977" />
        <rect x="383" y="338" width="15" height="42" rx="2" fill="#38bdf8" />
      </g>

      <g>
        <polygon
          points="1320,98 1568,72 1568,540 1320,518"
          fill="#0d211b"
          stroke="#00ff88"
          strokeWidth="3.5"
        />
        <polygon points="1334,112 1554,88 1554,524 1334,504" fill="url(#mrb-sky)" />

        <circle cx="1495" cy="170" r="26" fill="#b8ffdb" opacity="0.88" />

        <polygon points="1334,504 1334,370 1405,362 1405,510" fill="#051c17" />
        <polygon points="1400,510 1400,295 1475,286 1475,517" fill="#041612" />
        <polygon points="1470,516 1470,335 1554,326 1554,524" fill="#06221c" />

        <rect x="1418" y="322" width="10" height="8" fill="#ff2a55" opacity="0.88" />
        <rect x="1442" y="346" width="10" height="8" fill="#00ff88" opacity="0.88" />
        <rect x="1492" y="368" width="12" height="9" fill="#00ff88" opacity="0.85" />
        <rect x="1518" y="395" width="12" height="9" fill="#ff2a55" opacity="0.85" />

        <line x1="1444" y1="100" x2="1444" y2="514" stroke="#0d211b" strokeWidth="8" />
        <line x1="1334" y1="308" x2="1554" y2="298" stroke="#0d211b" strokeWidth="8" />
      </g>

      <polygon points="1334,112 1554,524 910,740 735,445" fill="url(#mrb-beam)" />

      <g opacity="0.75">
        <polygon
          points="835,190 860,204 860,232 835,246 810,232 810,204"
          fill="#260c1b"
          stroke="#ff2a55"
          strokeWidth="2"
        />
        <polygon
          points="888,186 913,200 913,228 888,242 863,228 863,200"
          fill="#102921"
          stroke="#00ff88"
          strokeWidth="2"
        />
        <rect x="1195" y="295" width="84" height="38" rx="6" fill="#0d1717" stroke="#00ff88" strokeWidth="1.8" />
        <text
          x="1237"
          y="320"
          textAnchor="middle"
          fill="#00ff88"
          fontFamily="monospace"
          fontSize="16"
          fontWeight="700"
        >
          23:59
        </text>
      </g>

      <g>

        <polygon points="695,705 1375,785 1295,845 645,745" fill="#030206" opacity="0.68" />

        <rect x="742" y="592" width="18" height="122" fill="#130d1c" stroke="#2c1d3d" strokeWidth="1.5" />
        <rect x="1295" y="654" width="22" height="145" fill="#0e1b1a" stroke="#184737" strokeWidth="1.5" />
        <rect x="1175" y="698" width="24" height="145" fill="#130d1c" stroke="#2c1d3d" strokeWidth="1.5" />

        <polygon
          points="700,560 1358,610 1245,706 620,618"
          fill="url(#mrb-desk)"
          stroke="#09060d"
          strokeWidth="2.5"
        />

        <line x1="705" y1="561" x2="1352" y2="610" stroke="#00ff88" strokeWidth="2.5" opacity="0.65" />

        <polygon
          points="775,585 1235,624 1168,684 725,624"
          fill="#100b18"
          stroke="#ff2a55"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />

        <g transform="translate(712, 558)">
          <rect x="0" y="0" width="24" height="28" rx="4" fill="#261224" stroke="#ff2a55" strokeWidth="1.8" />
          <path d="M 24 6 C 32 6, 32 20, 24 20" fill="none" stroke="#ff2a55" strokeWidth="3" />
        </g>

        <polygon
          points="1035,638 1175,654 1152,676 1012,658"
          fill="#1b1528"
          stroke="#00ff88"
          strokeWidth="1.6"
        />

        <ellipse cx="1015" cy="605" rx="138" ry="26" fill="#040208" opacity="0.65" />
      </g>

      <g transform="translate(1020, 478)">

        <polygon points="-78,108 74,118 90,136 -94,124" fill="#171324" stroke="#3c3352" strokeWidth="2" />
        <rect x="-24" y="74" width="46" height="44" rx="5" fill="#1d172c" stroke="#3f3557" strokeWidth="2" />

        <g>
          <path
            d="M 118 26 C 175 48, 198 118, 134 134"
            fill="none"
            stroke="#1b1528"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 118 26 C 175 48, 198 118, 134 134"
            fill="none"
            stroke="#ff2a55"
            strokeWidth="2.5"
            strokeLinecap="round"
            filter="url(#mrb-neon)"
          />
          <path
            d="M 116 32 C 166 56, 186 112, 132 128"
            fill="none"
            stroke="#00ff88"
            strokeWidth="2"
            strokeLinecap="round"
            filter="url(#mrb-neon)"
          />

          <rect x="86" y="116" width="54" height="36" rx="12" fill="#272138" stroke="#00ff88" strokeWidth="2.2" />
          <circle cx="110" cy="134" r="6" fill="#00ff88" opacity="0.8" filter="url(#mrb-neon)" />
        </g>

        <motion.g
          animate={{
            rotate: [11, 13.5, 11],
            y: [0, 4, 0],
          }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >

          <polygon
            points="-136,-106 -104,-128 118,-102 104,-84"
            fill="#2b253c"
            stroke="#0b0812"
            strokeWidth="2"
          />
          <polygon
            points="104,-84 142,-66 128,74 96,88"
            fill="#1a1526"
            stroke="#0b0812"
            strokeWidth="2"
          />

          <g stroke="#00ff88" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round">
            <line x1="112" y1="-44" x2="132" y2="-34" />
            <line x1="111" y1="-30" x2="131" y2="-20" />
            <line x1="110" y1="-16" x2="130" y2="-6" />
          </g>

          <rect
            x="-138"
            y="-104"
            width="244"
            height="194"
            rx="16"
            fill="url(#mrb-pc-body)"
            stroke="#4c4266"
            strokeWidth="3"
          />

          <rect x="-122" y="-88" width="212" height="148" rx="10" fill="#0a0812" stroke="#261f38" strokeWidth="2" />

          <motion.g
            animate={{ opacity: [1, 1, 0.35, 1, 0.85, 1] }}
            transition={{
              duration: 5.5,
              times: [0, 0.72, 0.75, 0.78, 0.81, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <rect
              x="-114"
              y="-80"
              width="196"
              height="132"
              rx="7"
              fill="url(#mrb-screen-bg)"
              stroke="#00ff88"
              strokeOpacity="0.65"
              strokeWidth="2"
            />
            <rect x="-114" y="-80" width="196" height="132" rx="7" fill="url(#mrb-scan)" />

            <motion.g
              filter="url(#mrb-neon)"
              style={{ originX: '-12px', originY: '-14px' }}
              animate={{ scaleY: [1, 1, 0.08, 1, 1, 0.08, 1] }}
              transition={{
                duration: 4.6,
                times: [0, 0.42, 0.45, 0.48, 0.84, 0.87, 0.9],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <rect x="-62" y="-34" width="36" height="28" rx="7" fill="#00ff88" />
              <rect x="14" y="-30" width="36" height="28" rx="7" fill="#00ff88" />

              <rect x="-66" y="-38" width="44" height="11" fill="#06231b" />
              <rect x="10" y="-34" width="44" height="11" fill="#06231b" />
            </motion.g>

            <path
              d="M -34 22 Q -6 34 26 24"
              fill="none"
              stroke="#00ff88"
              strokeWidth="4.5"
              strokeLinecap="round"
              filter="url(#mrb-neon)"
            />
          </motion.g>

          <motion.circle
            cx="-104"
            cy="74"
            r="4.5"
            fill="#ff2a55"
            filter="url(#mrb-neon)"
            animate={{ opacity: [1, 0.15, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <rect x="-88" y="70" width="14" height="7" rx="2" fill="#2d263f" />
          <rect x="-68" y="70" width="14" height="7" rx="2" fill="#2d263f" />

          <rect x="44" y="67" width="42" height="13" rx="2.5" fill="#ff2a55" opacity="0.85" />
        </motion.g>
      </g>

      <g>
        {MENU_DUST.map((p) => (
          <motion.circle
            key={p.id}
            cx={p.cx}
            cy={p.cy}
            r={p.r}
            fill="#b8ffdb"
            initial={{ opacity: 0.15, y: 0 }}
            animate={{
              opacity: [0.15, 0.7, 0.15],
              y: [-10, 10, -10],
            }}
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </g>

      <defs>
        <linearGradient id="mrb-menu-scrim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#07040b" stopOpacity="0.72" />
          <stop offset="45%" stopColor="#07040b" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#07040b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1600" height="900" fill="url(#mrb-menu-scrim)" />
    </svg>
  );
}
