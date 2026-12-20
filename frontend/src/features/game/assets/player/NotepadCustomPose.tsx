import { motion } from 'motion/react';

interface NotepadCustomPoseProps {
  accent: string;
  moveLabel?: string;
  isWriting?: boolean;
}

const SKIN_STROKE = '#6e3527';
const CREASE = '#9a5442';

const SPIRAL_RINGS = [18, 34, 50, 66, 82, 98, 114];
const RULE_LINES = [44, 66, 88, 110, 132, 154, 176];

export function NotepadCustomPose({
  accent,
  moveLabel,
  isWriting = false,
}: NotepadCustomPoseProps) {
  const displayLabel = moveLabel?.trim() || 'Osiris';
  const fontSize =
    displayLabel.length > 10 ? 22 : displayLabel.length > 7 ? 26 : 30;

  return (
    <g>

      <path
        d="M -4 -50
           C 16 -64, 42 -68, 62 -56
           C 72 -50, 74 -34, 62 -24
           L 16 -24
           Z"
        fill="url(#plh-skin)"
        stroke={SKIN_STROKE}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      <g transform="translate(76, -150) rotate(22)">
        {isWriting ? (

          <g>

            <rect
              x="6"
              y="10"
              width="134"
              height="190"
              rx="8"
              fill="#09050e"
              opacity="0.32"
            />

            <rect
              x="2"
              y="6"
              width="134"
              height="190"
              rx="7"
              fill="#bfa67a"
              stroke="#59462a"
              strokeWidth="2.4"
            />

            <rect
              x="0"
              y="2"
              width="130"
              height="188"
              rx="5"
              fill="#f7f0db"
              stroke="#d4c49e"
              strokeWidth="1.8"
            />

            <g stroke="#8bb4e6" strokeWidth="1.3" opacity="0.65">
              {RULE_LINES.map((y) => (
                <line key={y} x1="6" y1={y} x2="124" y2={y} />
              ))}
            </g>

            <line
              x1="22"
              y1="10"
              x2="22"
              y2="186"
              stroke="#e86b7a"
              strokeWidth="1.4"
              opacity="0.7"
            />

            <rect x="0" y="2" width="130" height="14" rx="4" fill="#2c243b" />
            {SPIRAL_RINGS.map((rx) => (
              <g key={rx}>
                <circle cx={rx} cy="16" r="2.6" fill="#231c30" />
                <path
                  d={`M ${rx - 2} -6 C ${rx - 4} 2, ${rx + 4} 10, ${rx + 1} 17`}
                  fill="none"
                  stroke="#9ca3af"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </g>
            ))}

            <defs>
              <clipPath id="np-write-clip">
                <motion.rect
                  x="24"
                  y="20"
                  height="44"
                  initial={{ width: 0 }}
                  animate={{ width: 100 }}
                  transition={{ duration: 0.76, ease: 'linear' }}
                />
              </clipPath>
            </defs>

            <text
              x="76"
              y="56"
              textAnchor="middle"
              fill="#1b2a6b"
              fontFamily="'Caveat', cursive"
              fontSize={fontSize}
              fontWeight="700"
              transform="rotate(-3 76 56)"
              clipPath="url(#np-write-clip)"
            >
              {displayLabel.slice(0, 12)}
            </text>

            <motion.path
              d="M 32 68 Q 76 63 118 67"
              fill="none"
              stroke="#1b2a6b"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.82"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.26, delay: 0.76, ease: 'easeOut' }}
            />

            <g transform="translate(38, 58)">
              <motion.g
                animate={{
                  x: [0, 14, 28, 42, 56, 68, 76, -6, 80],
                  y: [0, -7, 2, -6, 1, -7, 0, 10, 9],
                  rotate: [-4, 6, -5, 5, -4, 6, -2, 3, -3],
                }}
                transition={{
                  duration: 1.05,
                  times: [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.76, 1],
                  ease: 'linear',
                }}
              >
                <g transform="rotate(-48)">
                  <path
                    d="M 2 3 L 22 0 L 92 -3 L 92 6 L 22 5 Z"
                    fill="#110b19"
                    opacity="0.22"
                  />
                  <polygon
                    points="0,0 18,-5 18,5"
                    fill="#d1d5db"
                    stroke="#374151"
                    strokeWidth="1.2"
                  />
                  <circle cx="0" cy="0" r="1.8" fill="#1b2a6b" />
                  <rect
                    x="18"
                    y="-6"
                    width="74"
                    height="12"
                    rx="3"
                    fill="#1e3a8a"
                    stroke="#00ff88"
                    strokeWidth="1.4"
                  />
                  <rect x="18" y="-6.5" width="22" height="13" rx="2" fill="#111827" />
                  <rect x="92" y="-4" width="10" height="8" rx="2" fill="#9ca3af" />
                  <path
                    d="M 68 -6 L 88 -6 L 88 -10 L 66 -10"
                    fill="none"
                    stroke="#d1d5db"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              </motion.g>
            </g>

            <rect
              x="0"
              y="2"
              width="130"
              height="188"
              rx="5"
              fill="none"
              stroke={accent}
              strokeOpacity="0.35"
              strokeWidth="2"
            />
          </g>
        ) : (

          <motion.g
            style={{ originX: '65px', originY: '96px' }}
            animate={{ scaleX: [0.14, 1] }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
          >

            <rect
              x="6"
              y="10"
              width="134"
              height="190"
              rx="8"
              fill="#09050e"
              opacity="0.35"
            />

            <rect
              x="3"
              y="5"
              width="131"
              height="189"
              rx="6"
              fill="#efe5c8"
              stroke="#8c7a5b"
              strokeWidth="1.6"
            />

            <rect
              x="0"
              y="2"
              width="130"
              height="188"
              rx="6"
              fill="#bfa77c"
              stroke="#6b5638"
              strokeWidth="2.2"
            />

            <rect
              x="8"
              y="22"
              width="114"
              height="160"
              rx="4"
              fill="none"
              stroke="#8a714d"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />

            <rect x="0" y="2" width="130" height="14" rx="4" fill="#2c243b" />
            {SPIRAL_RINGS.map((rx) => (
              <g key={rx}>
                <circle cx={rx} cy="16" r="2.6" fill="#231c30" />
                <path
                  d={`M ${rx - 2} -6 C ${rx - 4} 2, ${rx + 4} 10, ${rx + 1} 17`}
                  fill="none"
                  stroke="#9ca3af"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </g>
            ))}

            <g opacity="0.55">
              <polygon
                points="65,78 82,98 65,118 48,98"
                fill="none"
                stroke="#4a3922"
                strokeWidth="2.4"
              />
              <circle cx="65" cy="98" r="5" fill="#4a3922" />

              <g fill="#4a3922">
                <rect x="76" y="156" width="2" height="14" />
                <rect x="80" y="156" width="4" height="14" />
                <rect x="86" y="156" width="1.5" height="14" />
                <rect x="90" y="156" width="3" height="14" />
                <rect x="95" y="156" width="2" height="14" />
                <rect x="99" y="156" width="4" height="14" />
                <rect x="105" y="156" width="2" height="14" />
                <rect x="109" y="156" width="3" height="14" />
              </g>
            </g>

            <rect
              x="0"
              y="2"
              width="130"
              height="188"
              rx="6"
              fill="none"
              stroke={accent}
              strokeOpacity="0.35"
              strokeWidth="2"
            />
          </motion.g>
        )}
      </g>

      <g>

        <path
          d="M 38 -36 C 58 -48, 82 -48, 88 -34 C 86 -20, 62 -10, 36 -8 Z"
          fill="#4a3922"
          opacity="0.18"
        />

        <path
          d="M -14 -50
             C 4 -50, 22 -46, 42 -42
             C 56 -48, 72 -50, 84 -42
             C 92 -36, 90 -24, 78 -18
             C 62 -10, 44 -4, 34 8
             C 24 22, 22 44, 6 54
             L -14 54
             Z"
          fill="url(#plh-arm)"
        />

        <path
          d="M -14 -50
             C 4 -50, 22 -46, 42 -42
             C 56 -48, 72 -50, 84 -42
             C 92 -36, 90 -24, 78 -18
             C 62 -10, 44 -4, 34 8
             C 24 22, 22 44, 6 54
             L -14 54"
          fill="none"
          stroke={SKIN_STROKE}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M 46 -39 Q 64 -46 78 -39"
          fill="none"
          stroke="#ffd9c4"
          strokeOpacity="0.55"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 58 -40 Q 62 -29 56 -18"
          fill="none"
          stroke={CREASE}
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M 71 -41 C 80 -42, 86 -36, 84 -28 C 78 -24, 71 -26, 69 -33 Z"
          fill="#f8d3c0"
          stroke="#c98a74"
          strokeWidth="1.2"
        />
      </g>
    </g>
  );
}
