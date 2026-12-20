import { useRef } from 'react';
import { motion } from 'motion/react';
import { useEyeTracking } from '../hooks/useEyeTracking';

interface HexChatAvatarProps {
  isHovered?: boolean;
  className?: string;
}

export function HexChatAvatar({
  isHovered = false,
  className = 'h-20 w-20',
}: HexChatAvatarProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { eyeOffset, eyeScaleY } = useEyeTracking(svgRef);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 160 160"
      className={`overflow-visible ${className}`}
      role="img"
      aria-label="HEX-03 computer head"
    >
      <defs>
        <radialGradient id="hex-portal-bg" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#0f3d2e" />
          <stop offset="68%" stopColor="#161024" />
          <stop offset="100%" stopColor="#0b0712" />
        </radialGradient>

        <linearGradient id="hex-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff2a55" />
          <stop offset="48%" stopColor="#00ff88" />
          <stop offset="100%" stopColor="#00e5a0" />
        </linearGradient>

        <linearGradient id="hex-chassis" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#433a58" />
          <stop offset="55%" stopColor="#241e33" />
          <stop offset="100%" stopColor="#141020" />
        </linearGradient>

        <linearGradient id="hex-side" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2d263e" />
          <stop offset="100%" stopColor="#120e1b" />
        </linearGradient>

        <radialGradient id="hex-screen" cx="50%" cy="48%" r="68%">
          <stop offset="0%" stopColor="#0a3e30" />
          <stop offset="100%" stopColor="#040a0d" />
        </radialGradient>

        <pattern id="hex-scanlines" width="4" height="5" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#000000" fillOpacity="0.26" />
        </pattern>

        <filter id="hex-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="hex-ring-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <clipPath id="hex-emerge-clip">
          <path d="M -20 -35 H 180 V 88 A 62 62 0 0 1 18 88 Z" />
        </clipPath>
      </defs>

      <motion.circle
        cx="80"
        cy="88"
        r="64"
        fill="none"
        stroke={isHovered ? '#00ff88' : '#ff2a55'}
        strokeOpacity={isHovered ? 0.5 : 0.25}
        strokeWidth="2.5"
        animate={{
          scale: isHovered ? [1, 1.07, 1] : [1, 1.04, 1],
          opacity: isHovered ? [0.55, 0.2, 0.55] : [0.28, 0.08, 0.28],
        }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '80px', originY: '88px' }}
      />

      <circle cx="80" cy="88" r="60" fill="url(#hex-portal-bg)" />

      <circle
        cx="80"
        cy="88"
        r="53"
        fill="none"
        stroke="#00ff88"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />

      <circle
        cx="80"
        cy="88"
        r="60"
        fill="none"
        stroke="url(#hex-ring-grad)"
        strokeWidth="4.5"
        filter="url(#hex-ring-glow)"
      />

      <g clipPath="url(#hex-emerge-clip)">
        <motion.g
          style={{ originX: '80px', originY: '98px' }}
          animate={{
            rotate: isHovered ? [-8, -5, -8] : [-7, -5.5, -7],
            y: isHovered ? [-7, -10, -7] : [0, -3.5, 0],
          }}
          transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <polygon
            points="126,28 142,35 139,108 124,114"
            fill="url(#hex-side)"
            stroke="#0d0915"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          <g stroke="#00ff88" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round">
            <line x1="130" y1="44" x2="138" y2="48" />
            <line x1="130" y1="53" x2="138" y2="57" />
            <line x1="129" y1="62" x2="137" y2="66" />
          </g>

          <polygon
            points="24,25 40,18 142,35 126,28"
            fill="#342c47"
            stroke="#0d0915"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          <rect
            x="22"
            y="24"
            width="106"
            height="92"
            rx="12"
            fill="url(#hex-chassis)"
            stroke="#594e76"
            strokeWidth="2.8"
          />

          <rect
            x="30"
            y="32"
            width="90"
            height="64"
            rx="8"
            fill="#0c0914"
            stroke="#2a223d"
            strokeWidth="2"
          />

          <rect
            x="34"
            y="36"
            width="82"
            height="56"
            rx="6"
            fill="url(#hex-screen)"
            stroke="#00ff88"
            strokeOpacity={isHovered ? 0.9 : 0.65}
            strokeWidth="1.8"
          />

          <rect
            x="34"
            y="36"
            width="82"
            height="56"
            rx="6"
            fill="url(#hex-scanlines)"
          />

          <g filter="url(#hex-glow)">
            <motion.g
              animate={{ x: eyeOffset.x, y: eyeOffset.y }}
              transition={{ type: 'spring', stiffness: 320, damping: 24, mass: 0.45 }}
            >
              <motion.g
                style={{ originX: '58px', originY: '58px' }}
                animate={{ scaleY: eyeScaleY }}
                transition={{ duration: 0.08 }}
              >
                <rect x="49" y="49" width="18" height="17" rx="4.5" fill="#00ff88" />
                <circle cx="59.5" cy="56" r="2.2" fill="#d9ffee" opacity="0.85" />
              </motion.g>

              <motion.g
                style={{ originX: '92px', originY: '58px' }}
                animate={{ scaleY: eyeScaleY }}
                transition={{ duration: 0.08 }}
              >
                <rect x="83" y="49" width="18" height="17" rx="4.5" fill="#00ff88" />
                <circle cx="93.5" cy="56" r="2.2" fill="#d9ffee" opacity="0.85" />
              </motion.g>
            </motion.g>

            <motion.path
              d={isHovered ? 'M 57 74 Q 75 88 93 74' : 'M 59 75 Q 75 84 91 74'}
              fill="none"
              stroke="#00ff88"
              strokeWidth="3.2"
              strokeLinecap="round"
              animate={{ x: eyeOffset.x * 0.35, y: eyeOffset.y * 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            />
          </g>

          <polygon
            points="36,38 56,38 44,90 36,90"
            fill="#ffffff"
            opacity="0.08"
          />

          <circle cx="40" cy="105" r="3" fill="#00ff88" filter="url(#hex-glow)" />
          <rect x="49" y="102" width="10" height="5" rx="1.5" fill="#2e2740" stroke="#534770" strokeWidth="1" />

          <rect
            x="84"
            y="100"
            width="36"
            height="10"
            rx="2.5"
            fill="#ff2a55"
            opacity="0.92"
            transform="rotate(-2 102 105)"
          />
          <text
            x="102"
            y="107.6"
            textAnchor="middle"
            fill="#19050b"
            fontFamily="monospace"
            fontSize="6.4"
            fontWeight="900"
            transform="rotate(-2 102 105)"
          >
            LIVE-AI
          </text>

          <motion.g
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
            filter="url(#hex-glow)"
            animate={{ opacity: [0.15, 1, 0.2, 0.9, 0.15] }}
            transition={{ duration: 1.7, repeat: Infinity }}
          >
            <polyline points="12,50 18,45 15,39 21,34" stroke="#00ff88" />
            <polyline points="138,26 144,21 141,16 147,11" stroke="#ff2a55" />
          </motion.g>
        </motion.g>
      </g>

      <path
        d="M 20 88 A 60 60 0 0 0 140 88"
        fill="none"
        stroke="url(#hex-ring-grad)"
        strokeWidth="5"
        strokeLinecap="round"
        filter="url(#hex-ring-glow)"
      />
    </svg>
  );
}
