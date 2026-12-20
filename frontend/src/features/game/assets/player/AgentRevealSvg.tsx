import { motion } from 'motion/react';

interface AgentRevealSvgProps {
  moveText: string;
}

const MINI_SPIRAL = [20, 36, 52, 68, 84, 100, 116, 132];
const MINI_RULES = [42, 64, 86, 108, 130];

export function AgentRevealSvg({ moveText }: AgentRevealSvgProps) {
  const displayLabel = moveText.trim() || 'Osiris';
  const fontSize =
    displayLabel.length > 10 ? 24 : displayLabel.length > 7 ? 30 : 36;

  return (
    <svg
      viewBox="0 0 360 230"
      className="block h-full w-full"
      role="img"
      aria-label={`Player holding up notepad showing ${displayLabel}`}
    >
      <defs>

        <linearGradient id="ag-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#122b23" />
          <stop offset="50%" stopColor="#191124" />
          <stop offset="100%" stopColor="#3b0c1c" />
        </linearGradient>

        <radialGradient id="ag-glow-green" cx="24%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#00ff88" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#00ff88" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="ag-glow-red" cx="85%" cy="65%" r="55%">
          <stop offset="0%" stopColor="#ff2a55" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ff2a55" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="ag-skin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8c7ab" />
          <stop offset="60%" stopColor="#e2a083" />
          <stop offset="100%" stopColor="#b8715b" />
        </linearGradient>

        <linearGradient id="ag-hoodie" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b234d" />
          <stop offset="55%" stopColor="#231432" />
          <stop offset="100%" stopColor="#11091a" />
        </linearGradient>

        <pattern id="ag-scan" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1.2" fill="#000000" fillOpacity="0.08" />
        </pattern>

        <filter id="ag-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.52" />
        </filter>

        <filter id="ag-neon" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="360" height="230" fill="url(#ag-bg)" />
      <rect width="360" height="230" fill="url(#ag-glow-green)" />
      <rect width="360" height="230" fill="url(#ag-glow-red)" />

      <rect x="16" y="22" width="52" height="72" rx="4" fill="#0b241d" stroke="#00ff88" strokeOpacity="0.28" strokeWidth="1.5" />
      <rect x="268" y="28" width="68" height="48" rx="4" fill="#260c1b" stroke="#ff2a55" strokeOpacity="0.3" strokeWidth="1.5" />

      <g>

        <path
          d="M 12 232
             C 18 176, 42 142, 92 138
             L 126 138
             C 166 142, 186 176, 190 232 Z"
          fill="url(#ag-hoodie)"
          stroke="#0a0610"
          strokeWidth="2.4"
        />

        <path
          d="M 18 226 C 24 178, 46 146, 90 140"
          fill="none"
          stroke="#00ff88"
          strokeOpacity="0.6"
          strokeWidth="2.2"
        />

        <path
          d="M 68 134 C 78 158, 138 158, 148 134 C 134 118, 82 118, 68 134 Z"
          fill="#2d1a3d"
          stroke="#0a0610"
          strokeWidth="2.2"
        />
        <line x1="96" y1="154" x2="94" y2="188" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        <line x1="118" y1="154" x2="120" y2="186" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />

        <rect x="94" y="114" width="26" height="30" rx="8" fill="#c9836a" />

        <path
          d="M 72 72
             C 72 42, 142 42, 142 72
             L 140 102
             C 138 122, 122 130, 107 130
             C 92 130, 76 122, 74 102 Z"
          fill="url(#ag-skin)"
          stroke="#6e3527"
          strokeWidth="2.2"
        />

        <path
          d="M 70 74
             C 68 42, 98 28, 126 36
             C 144 40, 148 56, 144 76
             C 136 58, 120 54, 102 56
             C 86 58, 76 64, 70 74 Z"
          fill="#1b1426"
          stroke="#0a0610"
          strokeWidth="2"
        />

        <g>
          <rect x="78" y="76" width="27" height="14" rx="4" fill="#09080f" stroke="#00ff88" strokeWidth="1.5" />
          <rect x="111" y="76" width="27" height="14" rx="4" fill="#09080f" stroke="#ff2a55" strokeWidth="1.5" />
          <line x1="105" y1="81" x2="111" y2="81" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="83" y1="88" x2="94" y2="78" stroke="#00ff88" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
          <line x1="116" y1="88" x2="127" y2="78" stroke="#ff2a55" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        </g>

        <path
          d="M 98 110 Q 110 114 122 108"
          fill="none"
          stroke="#6e3527"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      <motion.g
        initial={{ x: -26, y: 12, scale: 0.84 }}
        animate={{ x: 0, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        filter="url(#ag-shadow)"
      >

        <g stroke="#00ff88" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" filter="url(#ag-neon)">
          <line x1="162" y1="46" x2="178" y2="56" />
          <line x1="322" y1="30" x2="340" y2="22" stroke="#ff2a55" />
          <line x1="328" y1="168" x2="346" y2="176" />
        </g>

        <g transform="translate(178, 32) rotate(-5)">

          <rect x="3" y="5" width="146" height="162" rx="8" fill="#bfa67a" stroke="#59462a" strokeWidth="2.2" />

          <rect x="0" y="2" width="142" height="160" rx="6" fill="#f7f0db" stroke="#d4c49e" strokeWidth="1.8" />

          <g stroke="#8bb4e6" strokeWidth="1.2" opacity="0.65">
            {MINI_RULES.map((y) => (
              <line key={y} x1="6" y1={y} x2="136" y2={y} />
            ))}
          </g>

          <line x1="22" y1="10" x2="22" y2="158" stroke="#e86b7a" strokeWidth="1.4" opacity="0.7" />

          <rect x="0" y="2" width="142" height="14" rx="4" fill="#2c243b" />
          {MINI_SPIRAL.map((rx) => (
            <g key={rx}>
              <circle cx={rx} cy="16" r="2.4" fill="#231c30" />
              <path
                d={`M ${rx - 2} -6 C ${rx - 4} 2, ${rx + 4} 10, ${rx + 1} 17`}
                fill="none"
                stroke="#9ca3af"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          ))}

          <text
            x="84"
            y="78"
            textAnchor="middle"
            fill="#1b2a6b"
            fontFamily="'Caveat', cursive"
            fontSize={fontSize}
            fontWeight="700"
            transform="rotate(-3 84 78)"
          >
            {displayLabel.slice(0, 12)}
          </text>
          <path
            d="M 38 91 Q 84 85 130 89"
            fill="none"
            stroke="#1b2a6b"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="M 0 88 C 14 82, 34 84, 34 96 C 46 100, 48 114, 36 118 C 44 122, 42 134, 32 138 C 36 144, 32 152, 20 154 L 0 154 Z"
            fill="#4a3922"
            opacity="0.16"
          />
        </g>

        <g>

          <path
            d="M 116 226 L 148 176 L 182 194 L 154 236 Z"
            fill="url(#ag-hoodie)"
            stroke="#0a0610"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M 145 178 L 156 164 L 188 182 L 178 196 Z"
            fill="#2c1c3a"
            stroke="#0a0610"
            strokeWidth="2"
          />
          <line x1="118" y1="224" x2="152" y2="174" stroke="#ff2a55" strokeOpacity="0.8" strokeWidth="2.2" />

          <path
            d="M 156 166
               C 162 146, 170 124, 182 110
               C 192 98, 208 98, 214 106
               C 218 112, 210 118, 198 122
               C 190 124, 184 128, 182 134
               C 198 128, 216 126, 224 132
               C 228 138, 222 145, 208 147
               C 198 148, 192 148, 190 149
               C 206 146, 218 146, 222 153
               C 225 159, 218 164, 206 165
               C 196 166, 190 165, 188 166
               C 200 165, 210 166, 213 172
               C 215 177, 208 182, 196 182
               C 188 182, 182 182, 178 184
               L 174 186
               Z"
            fill="url(#ag-skin)"
            stroke="#6e3527"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          <g fill="#f8d3c0" stroke="#c98a74" strokeWidth="1">
            <path d="M 203 102 C 209 101, 213 104, 212 108 C 208 110, 204 109, 202 106 Z" />
            <path d="M 213 130 C 220 129, 224 133, 222 138 C 217 140, 213 138, 212 134 Z" />
            <path d="M 212 149 C 218 149, 221 152, 220 156 C 215 158, 212 157, 211 153 Z" />
            <path d="M 204 168 C 209 168, 212 170, 211 174 C 207 175, 204 174, 203 171 Z" />
          </g>
          <g fill="none" stroke="#9a5442" strokeOpacity="0.6" strokeWidth="1.4" strokeLinecap="round">
            <path d="M 192 108 Q 194 114 192 119" />
            <path d="M 200 132 Q 202 138 200 144" />
            <path d="M 200 151 Q 201 156 199 161" />
          </g>
        </g>
      </motion.g>

      <rect width="360" height="230" fill="url(#ag-scan)" pointerEvents="none" />
      <g stroke="#00ff88" strokeOpacity="0.6" strokeWidth="2" fill="none">
        <polyline points="10,24 10,10 24,10" />
        <polyline points="336,10 350,10 350,24" />
        <polyline points="10,206 10,220 24,220" />
        <polyline points="336,220 350,220 350,206" />
      </g>
    </svg>
  );
}
