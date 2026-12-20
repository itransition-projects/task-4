import { motion } from 'motion/react';

export interface RoomBackgroundProps {
  className?: string;
}

const DUST_PARTICLES = [
  { id: 'd1', cx: 1210, cy: 260, r: 2.6, delay: 0, dur: 5.5 },
  { id: 'd2', cx: 1120, cy: 340, r: 2.1, delay: 1.2, dur: 6.2 },
  { id: 'd3', cx: 1030, cy: 420, r: 3.0, delay: 0.6, dur: 5.0 },
  { id: 'd4', cx: 1290, cy: 390, r: 2.2, delay: 2.1, dur: 6.8 },
  { id: 'd5', cx: 950, cy: 490, r: 2.5, delay: 1.7, dur: 5.8 },
  { id: 'd6', cx: 1160, cy: 470, r: 1.9, delay: 0.3, dur: 4.9 },
] as const;

export function RoomBackground({ className }: RoomBackgroundProps) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Bright red and green neon game room"
    >
      <defs>

        <linearGradient id="rb-wall-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4a0918" />
          <stop offset="35%" stopColor="#260c1f" />
          <stop offset="68%" stopColor="#0d2922" />
          <stop offset="100%" stopColor="#073b29" />
        </linearGradient>

        <linearGradient id="rb-ceiling-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2c0610" />
          <stop offset="50%" stopColor="#160a16" />
          <stop offset="100%" stopColor="#062319" />
        </linearGradient>

        <linearGradient id="rb-right-wall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0b3b29" />
          <stop offset="60%" stopColor="#082a1f" />
          <stop offset="100%" stopColor="#041913" />
        </linearGradient>

        <linearGradient id="rb-left-wall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5e0b1e" />
          <stop offset="100%" stopColor="#270611" />
        </linearGradient>

        <radialGradient id="rb-red-glow" cx="22%" cy="38%" r="52%">
          <stop offset="0%" stopColor="#ff2247" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#ff1744" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff1744" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="rb-green-glow" cx="80%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#00ff88" stopOpacity="0.58" />
          <stop offset="48%" stopColor="#00e676" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#00e676" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="rb-window-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#071e26" />
          <stop offset="50%" stopColor="#0c4238" />
          <stop offset="100%" stopColor="#19b86c" />
        </linearGradient>

        <linearGradient id="rb-window-beam" x1="100%" y1="20%" x2="0%" y2="85%">
          <stop offset="0%" stopColor="#3dff9e" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#00ff88" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#00ff88" stopOpacity="0" />
        </linearGradient>

        <pattern id="rb-wall-grid" width="80" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M 80 0 L 0 0 0 44"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.045"
            strokeWidth="1.2"
          />
          <path
            d="M 40 22 L 80 22 M 0 22 L 40 22"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.03"
            strokeWidth="1"
          />
        </pattern>

        <filter id="rb-neon-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="rb-soft-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      <rect x="140" y="75" width="1040" height="655" fill="url(#rb-wall-grad)" />
      <rect x="140" y="75" width="1040" height="655" fill="url(#rb-wall-grid)" />

      <polygon points="0,0 1600,0 1180,75 140,75" fill="url(#rb-ceiling-grad)" />

      <polygon points="0,0 140,75 140,730 0,900" fill="url(#rb-left-wall)" />

      <polygon points="1180,75 1600,0 1600,900 1180,730" fill="url(#rb-right-wall)" />

      <polygon points="0,900 140,730 1180,730 1600,900" fill="#0d0811" />

      <g stroke="#000000" strokeOpacity="0.45" strokeWidth="3">
        <line x1="140" y1="75" x2="140" y2="730" />
        <line x1="1180" y1="75" x2="1180" y2="730" />
        <line x1="140" y1="75" x2="1180" y2="75" />
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#rb-red-glow)" />
      <rect x="0" y="0" width="1600" height="900" fill="url(#rb-green-glow)" />

      <g filter="url(#rb-neon-blur)">
        <line
          x1="150"
          y1="80"
          x2="650"
          y2="80"
          stroke="#ff2a55"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="670"
          y1="80"
          x2="1170"
          y2="80"
          stroke="#00ff88"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <line x1="150" y1="80" x2="650" y2="80" stroke="#ffd6de" strokeWidth="2" />
      <line x1="670" y1="80" x2="1170" y2="80" stroke="#d9ffec" strokeWidth="2" />

      <g>
        <polygon points="32,120 64,132 64,760 32,795" fill="#1b0811" stroke="#3a1020" strokeWidth="2" />
        <motion.line
          x1="48"
          y1="145"
          x2="48"
          y2="740"
          stroke="#ff2247"
          strokeWidth="10"
          strokeLinecap="round"
          filter="url(#rb-neon-blur)"
          animate={{ opacity: [0.75, 1, 0.82, 1] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <line x1="48" y1="145" x2="48" y2="740" stroke="#ffccd6" strokeWidth="3" strokeLinecap="round" />
      </g>

      <g transform="translate(185, 130)">
        <rect x="0" y="0" width="135" height="185" rx="6" fill="#170a18" stroke="#ff355e" strokeWidth="3" />
        <rect x="10" y="10" width="115" height="165" rx="3" fill="#290c1e" />

        <circle cx="67" cy="72" r="34" fill="#ff2e55" />
        <rect x="30" y="72" width="76" height="4" fill="#290c1e" />
        <rect x="30" y="82" width="76" height="5" fill="#290c1e" />
        <rect x="30" y="93" width="76" height="6" fill="#290c1e" />

        <path d="M12,125 L123,125 M12,142 L123,142 M12,160 L123,160" stroke="#00ff88" strokeWidth="1.5" opacity="0.7" />
        <path d="M67,112 L25,172 M67,112 L52,172 M67,112 L82,172 M67,112 L110,172" stroke="#00ff88" strokeWidth="1.2" opacity="0.6" />

        <rect x="-8" y="6" width="26" height="10" rx="2" fill="#00ff88" opacity="0.65" transform="rotate(-24 -8 6)" />
        <rect x="112" y="166" width="26" height="10" rx="2" fill="#ff355e" opacity="0.65" transform="rotate(-22 112 166)" />
      </g>

      <g transform="translate(345, 148) rotate(3)">
        <rect x="0" y="0" width="95" height="122" rx="5" fill="#0c261d" stroke="#00ff88" strokeWidth="2.5" />
        <polygon points="47,20 75,62 47,104 19,62" fill="none" stroke="#00ff88" strokeWidth="3" />
        <circle cx="47" cy="62" r="14" fill="#ff2a55" />
        <rect x="22" y="108" width="50" height="4" rx="2" fill="#00ff88" opacity="0.75" />
      </g>

      <g transform="translate(172, 375)">

        <rect x="8" y="18" width="276" height="16" rx="4" fill="#000000" opacity="0.4" />

        <rect x="0" y="0" width="284" height="16" rx="4" fill="#2a1628" stroke="#ff355e" strokeWidth="2" />

        <line x1="12" y1="18" x2="272" y2="18" stroke="#00ff88" strokeWidth="3" filter="url(#rb-neon-blur)" />

        <rect x="18" y="-58" width="18" height="58" rx="2" fill="#ff2a55" stroke="#180814" strokeWidth="1.5" />
        <rect x="38" y="-66" width="20" height="66" rx="2" fill="#00d977" stroke="#180814" strokeWidth="1.5" />
        <rect x="60" y="-50" width="16" height="50" rx="2" fill="#ff7043" stroke="#180814" strokeWidth="1.5" />
        <rect x="82" y="-56" width="18" height="56" rx="2" fill="#38bdf8" stroke="#180814" strokeWidth="1.5" transform="rotate(-8 82 0)" />

        <g transform="translate(142, -46)">
          <polygon points="6,24 34,24 30,46 10,46" fill="#d9466a" stroke="#1b0812" strokeWidth="1.5" />
          <path d="M20,24 C10,12 4,14 2,4 C12,6 16,12 20,16 C24,8 30,2 38,6 C34,16 28,18 20,24 Z" fill="#00ff88" />
          <path d="M20,24 C18,12 18,4 20,-4 C23,4 24,12 20,24 Z" fill="#4dffaa" />
        </g>

        <g transform="translate(216, -54)">
          <rect x="8" y="42" width="32" height="12" rx="2" fill="#231222" stroke="#ff355e" strokeWidth="1.5" />
          <rect x="10" y="10" width="28" height="32" rx="6" fill="#182b27" stroke="#00ff88" strokeWidth="2" />
          <rect x="15" y="19" width="7" height="6" rx="1" fill="#ff2a55" />
          <rect x="26" y="19" width="7" height="6" rx="1" fill="#ff2a55" />
          <line x1="24" y1="10" x2="24" y2="2" stroke="#00ff88" strokeWidth="2" />
          <circle cx="24" cy="1" r="3" fill="#ff2a55" />
        </g>
      </g>

      <g transform="translate(940, 118)">
        <rect x="0" y="0" width="150" height="64" rx="5" fill="#111d1c" stroke="#1e463a" strokeWidth="2" />
        <g stroke="#091110" strokeWidth="4">
          <line x1="12" y1="14" x2="138" y2="14" />
          <line x1="12" y1="26" x2="138" y2="26" />
          <line x1="12" y1="38" x2="138" y2="38" />
          <line x1="12" y1="50" x2="138" y2="50" />
        </g>
      </g>

      <g transform="translate(972, 238)">
        <rect x="0" y="0" width="44" height="44" rx="2" fill="#00ff88" opacity="0.88" transform="rotate(-6)" />
        <line x1="8" y1="14" x2="34" y2="12" stroke="#083321" strokeWidth="2.5" />
        <line x1="8" y1="24" x2="28" y2="22" stroke="#083321" strokeWidth="2.5" />

        <rect x="52" y="12" width="42" height="42" rx="2" fill="#ff3b60" opacity="0.9" transform="rotate(7 52 12)" />
        <line x1="60" y1="26" x2="84" y2="29" stroke="#3d0713" strokeWidth="2.5" />
        <line x1="60" y1="36" x2="78" y2="38" stroke="#3d0713" strokeWidth="2.5" />
      </g>

      <g opacity="0.85">
        <polygon
          points="515,140 545,157 545,191 515,208 485,191 485,157"
          fill="#260c1b"
          stroke="#ff2a55"
          strokeWidth="2.5"
        />
        <polygon
          points="578,140 608,157 608,191 578,208 548,191 548,157"
          fill="#102921"
          stroke="#00ff88"
          strokeWidth="2.5"
        />
        <polygon
          points="546,195 576,212 576,246 546,263 516,246 516,212"
          fill="#260c1b"
          stroke="#ff2a55"
          strokeWidth="2"
        />
        <polygon
          points="855,148 885,165 885,199 855,216 825,199 825,165"
          fill="#102921"
          stroke="#00ff88"
          strokeWidth="2.5"
        />
        <polygon
          points="824,202 854,219 854,253 824,270 794,253 794,219"
          fill="#260c1b"
          stroke="#ff2a55"
          strokeWidth="2"
        />
      </g>

      <g>

        <rect x="260" y="540" width="46" height="32" rx="4" fill="#1f1422" stroke="#4c2c46" strokeWidth="2" />
        <circle cx="275" cy="556" r="4" fill="#09050b" />
        <circle cx="291" cy="556" r="4" fill="#09050b" />

        <path
          d="M 275 558 C 280 620, 360 605, 430 660"
          fill="none"
          stroke="#15101a"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M 291 558 C 310 640, 395 625, 460 670"
          fill="none"
          stroke="#ff2a55"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M 1050 420 C 1060 510, 995 550, 960 660"
          fill="none"
          stroke="#00ff88"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      <g transform="translate(1015, 345)">
        <rect x="0" y="0" width="110" height="52" rx="8" fill="#0d1717" stroke="#00ff88" strokeWidth="2" />
        <text
          x="55"
          y="33"
          textAnchor="middle"
          fill="#00ff88"
          fontFamily="monospace"
          fontSize="22"
          fontWeight="700"
          letterSpacing="2"
        >
          23:59
        </text>
      </g>

      <g>

        <polygon
          points="1232,126 1545,62 1545,620 1232,566"
          fill="#0d211b"
          stroke="#00ff88"
          strokeWidth="4"
        />

        <polygon points="1248,142 1528,84 1528,600 1248,552" fill="url(#rb-window-sky)" />

        <circle cx="1450" cy="185" r="34" fill="#b8ffdb" opacity="0.85" />
        <circle cx="1450" cy="185" r="54" fill="#00ff88" opacity="0.22" filter="url(#rb-soft-blur)" />

        <polygon points="1248,552 1248,415 1305,405 1305,562" fill="#06211c" />
        <polygon points="1300,561 1300,340 1372,326 1372,573" fill="#051a16" />
        <polygon points="1368,573 1368,382 1445,368 1445,586" fill="#072721" />
        <polygon points="1440,585 1440,290 1528,272 1528,600" fill="#041512" />

        <g>
          <rect x="1316" y="360" width="12" height="10" fill="#ff2a55" opacity="0.9" />
          <rect x="1338" y="380" width="12" height="10" fill="#00ff88" opacity="0.9" />
          <rect x="1318" y="410" width="12" height="10" fill="#00ff88" opacity="0.8" />
          <rect x="1388" y="405" width="14" height="10" fill="#ff2a55" opacity="0.85" />
          <rect x="1410" y="435" width="14" height="10" fill="#00ff88" opacity="0.85" />
          <rect x="1460" y="325" width="16" height="12" fill="#ff2a55" opacity="0.9" />
          <rect x="1488" y="355" width="16" height="12" fill="#00ff88" opacity="0.9" />
          <rect x="1462" y="395" width="16" height="12" fill="#00ff88" opacity="0.8" />
        </g>

        <line x1="1388" y1="113" x2="1388" y2="576" stroke="#0d211b" strokeWidth="10" />
        <line x1="1248" y1="348" x2="1528" y2="338" stroke="#0d211b" strokeWidth="10" />

        <g stroke="#11382c" strokeWidth="6" opacity="0.85">
          <line x1="1248" y1="158" x2="1528" y2="104" />
          <line x1="1248" y1="176" x2="1528" y2="124" />
          <line x1="1248" y1="194" x2="1528" y2="144" />
          <line x1="1248" y1="212" x2="1528" y2="164" />
        </g>

        <polygon points="1220,566 1558,622 1558,644 1220,584" fill="#123228" stroke="#00ff88" strokeWidth="2" />
      </g>

      <polygon points="1248,142 1528,600 940,760 720,420" fill="url(#rb-window-beam)" />

      <g>
        {DUST_PARTICLES.map((p) => (
          <motion.circle
            key={p.id}
            cx={p.cx}
            cy={p.cy}
            r={p.r}
            fill="#b8ffdb"
            initial={{ opacity: 0.15, y: 0 }}
            animate={{
              opacity: [0.15, 0.75, 0.2],
              y: [-14, 10, -14],
              x: [-6, 6, -6],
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

      <rect
        x="0"
        y="0"
        width="1600"
        height="900"
        fill="none"
        stroke="#060208"
        strokeWidth="36"
        opacity="0.35"
      />
    </svg>
  );
}
