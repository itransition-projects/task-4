import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';

export interface HandshakeSpriteProps {
  className?: string;
}

const PORT_X = 968;
const PORT_Y = 460;
const BASE_PC_WRIST_X = 990;
const BASE_PC_WRIST_Y = 646;

const SKIN_STROKE = '#6e3527';
const CREASE = '#9a5442';

function buildCablePath(
  endX: number,
  endY: number,
  offsetY = 0,
  extraBend = 0,
): string {
  const startX = PORT_X;
  const startY = PORT_Y + offsetY * 0.45;
  const targetX = endX;
  const targetY = endY + offsetY;

  const dist = Math.hypot(targetX - startX, targetY - startY);
  const slack = Math.max(48, 250 - dist * 0.46) + extraBend;

  const cp1x = startX + 130 + slack * 0.52;
  const cp1y = startY + 14 + slack * 0.24;
  const cp2x = targetX + 115 + slack * 0.46;
  const cp2y = targetY + 18 + slack * 0.34;

  return `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;
}

export function HandshakeSprite({ className }: HandshakeSpriteProps) {

  const shakeY = useMotionValue(0);

  useEffect(() => {
    const ctrl = animate(shakeY, [0, -24, 12, -22, 10, 0], {
      duration: 1.05,
      repeat: Infinity,
      ease: 'easeInOut',
    });
    return () => ctrl.stop();
  }, [shakeY]);

  const mainCableD = useTransform(shakeY, (dy) =>
    buildCablePath(BASE_PC_WRIST_X, BASE_PC_WRIST_Y + dy, 0, 0),
  );
  const redWireD = useTransform(shakeY, (dy) =>
    buildCablePath(BASE_PC_WRIST_X, BASE_PC_WRIST_Y + dy, 12, 16),
  );
  const greenWireD = useTransform(shakeY, (dy) =>
    buildCablePath(BASE_PC_WRIST_X, BASE_PC_WRIST_Y + dy, -11, -12),
  );

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Player hand and computer cyber hand firmly shaking hands"
    >
      <defs>

        <linearGradient id="hs-skin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8c7ab" />
          <stop offset="55%" stopColor="#e2a083" />
          <stop offset="100%" stopColor="#bf7760" />
        </linearGradient>
        <linearGradient id="hs-arm" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f1b99c" />
          <stop offset="60%" stopColor="#d48f73" />
          <stop offset="100%" stopColor="#a8634f" />
        </linearGradient>
        <linearGradient id="hs-sleeve" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3d2550" />
          <stop offset="50%" stopColor="#261737" />
          <stop offset="100%" stopColor="#140b1e" />
        </linearGradient>

        <linearGradient id="hs-metal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4c4564" />
          <stop offset="50%" stopColor="#29233a" />
          <stop offset="100%" stopColor="#14111f" />
        </linearGradient>
        <linearGradient id="hs-finger" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60567d" />
          <stop offset="55%" stopColor="#372f4d" />
          <stop offset="100%" stopColor="#1d182d" />
        </linearGradient>
        <linearGradient id="hs-cable" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1c1629" />
          <stop offset="50%" stopColor="#382f4f" />
          <stop offset="100%" stopColor="#14101d" />
        </linearGradient>

        <filter id="hs-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="hs-shadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#000000" floodOpacity="0.48" />
        </filter>
      </defs>

      <g>
        <motion.path
          d={mainCableD}
          fill="none"
          stroke="url(#hs-cable)"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <motion.path
          d={mainCableD}
          fill="none"
          stroke="#0a0712"
          strokeWidth="20"
          strokeDasharray="6 10"
        />
        <motion.path
          d={redWireD}
          fill="none"
          stroke="#ff2a55"
          strokeWidth="4"
          strokeLinecap="round"
          filter="url(#hs-glow)"
        />
        <motion.path
          d={greenWireD}
          fill="none"
          stroke="#00ff88"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#hs-glow)"
        />
        <circle cx={PORT_X} cy={PORT_Y} r="10" fill="#181326" stroke="#00ff88" strokeWidth="3" />
      </g>

      <motion.g style={{ y: shakeY }} filter="url(#hs-shadow)">

        <ellipse
          cx="775"
          cy="655"
          rx="110"
          ry="74"
          fill="#ffd166"
          opacity="0.16"
          filter="url(#hs-glow)"
        />

        <g>

          <path
            d="M 922 608 L 998 612 C 1014 614, 1018 678, 998 680 L 922 684 Z"
            fill="url(#hs-metal)"
            stroke="#00ff88"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect x="942" y="622" width="12" height="48" rx="4" fill="#ff2a55" />
          <circle cx="980" cy="646" r="11" fill="#0d0a15" stroke="#00ff88" strokeWidth="2.5" />
          <circle cx="980" cy="646" r="4" fill="#00ff88" filter="url(#hs-glow)" />

          <path
            d="M 858 604
               C 844 584, 822 574, 804 578
               C 790 581, 788 598, 802 610
               L 838 622 Z"
            fill="url(#hs-finger)"
            stroke="#00ff88"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          <path
            d="M 804 600
               L 924 602
               C 938 614, 938 684, 922 698
               C 886 712, 844 724, 808 726
               C 794 714, 790 634, 804 600 Z"
            fill="url(#hs-metal)"
            stroke="#00ff88"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />

          <circle cx="884" cy="652" r="13" fill="#00ff88" opacity="0.88" filter="url(#hs-glow)" />
          <circle cx="884" cy="652" r="5" fill="#ffffff" opacity="0.85" />
        </g>

        <g transform="translate(592 714) rotate(-17) scale(1.14)">

          <path
            d="M 10 -48
               C -98 -56, -320 -92, -780 -160
               L -780 180
               C -320 116, -98 64, 10 52
               Z"
            fill="url(#hs-arm)"
            stroke={SKIN_STROKE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M -40 -46 Q -70 -54 -120 -60"
            fill="none"
            stroke="#ffd9c4"
            strokeOpacity="0.45"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path
            d="M -113 -63 Q -104 0 -113 72 C -99 74, -83 70, -69 65 Q -60 0 -69 -57 C -83 -60, -99 -64, -113 -63 Z"
            fill="#17111f"
            stroke="#2d2340"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <g stroke="#2d2340" strokeWidth="1.6">
            <line x1="-107" y1="-47" x2="-71" y2="-47" />
            <line x1="-105" y1="47" x2="-71" y2="47" />
          </g>
          <rect x="-118" y="-29" width="56" height="58" rx="13" fill="#231a32" stroke="#00ff88" strokeWidth="2.6" />
          <rect x="-111" y="-22" width="42" height="44" rx="8" fill="#061a15" />
          <text
            x="-90"
            y="5"
            textAnchor="middle"
            fill="#00ff88"
            fontFamily="monospace"
            fontSize="13"
            fontWeight="800"
            filter="url(#hs-glow)"
          >
            VS
          </text>
          <rect x="-63" y="-6" width="6" height="12" rx="2" fill="#ff2a55" />

          <path
            d="M -168 -70
               C -330 -98, -540 -132, -800 -174
               L -800 198
               C -540 148, -330 116, -168 82
               Z"
            fill="url(#hs-sleeve)"
            stroke="#0b0710"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <g fill="none" stroke="#0e0914" strokeWidth="5" strokeLinecap="round" opacity="0.7">
            <path d="M -260 -82 Q -248 0 -270 94" />
            <path d="M -390 -102 Q -372 10 -400 120" />
          </g>

          <path
            d="M -150 -70 Q -138 6 -150 84 L -192 90 Q -180 6 -192 -76 Z"
            fill="#2c1c3a"
            stroke="#0b0710"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M -192 -76 C -360 -104, -560 -138, -800 -174"
            fill="none"
            stroke="#ff2a55"
            strokeWidth="4"
            strokeOpacity="0.9"
          />

          <path
            d="M -4 -48
               C 38 -56, 86 -66, 134 -56
               C 164 -48, 178 -16, 176 22
               C 172 52, 148 70, 112 72
               C 68 74, 30 66, -4 52
               Z"
            fill="url(#hs-skin)"
            stroke={SKIN_STROKE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          <g fill="none" stroke={CREASE} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round">
            <path d="M 22 -24 Q 68 -32 108 -34" />
            <path d="M 24 0 Q 70 -2 112 0" />
            <path d="M 22 24 Q 64 26 102 28" />
          </g>
        </g>

        <g>

          <path
            d="M 716 632
               C 700 658, 702 708, 728 730
               L 808 726
               C 818 692, 816 654, 804 630 Z"
            fill="#3b1614"
            opacity="0.36"
          />

          <path
            d="M 816 620
               L 744 622
               C 722 623, 718 648, 740 650
               L 814 648"
            fill="url(#hs-finger)"
            stroke="#00ff88"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <path
            d="M 818 648
               L 732 652
               C 710 653, 708 678, 730 680
               L 816 676"
            fill="url(#hs-finger)"
            stroke="#00ff88"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <path
            d="M 816 676
               L 740 680
               C 718 682, 718 706, 740 708
               L 814 704"
            fill="url(#hs-finger)"
            stroke="#00ff88"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <path
            d="M 812 704
               L 754 708
               C 736 709, 736 730, 756 730
               L 808 726"
            fill="url(#hs-finger)"
            stroke="#00ff88"
            strokeWidth="2.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <path
            d="M 804 622 L 832 618 C 838 648, 836 690, 826 718 L 806 722 Z"
            fill="url(#hs-metal)"
          />
          <line x1="816" y1="620" x2="810" y2="722" stroke="#00ff88" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />

          <g stroke="#00ff88" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round">
            <line x1="766" y1="626" x2="766" y2="644" />
            <line x1="758" y1="656" x2="758" y2="674" />
            <line x1="764" y1="684" x2="764" y2="702" />
            <line x1="774" y1="712" x2="774" y2="725" />
          </g>
        </g>

        <g>

          <path
            d="M 684 612 C 722 604, 774 606, 806 616 C 792 628, 734 630, 686 624 Z"
            fill="#0a0612"
            opacity="0.38"
          />

          <path
            d="M 642 630
               C 672 586, 736 574, 788 588
               C 812 595, 814 618, 792 624
               C 750 632, 704 634, 658 646 Z"
            fill="url(#hs-skin)"
            stroke={SKIN_STROKE}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          <path
            d="M 678 602 Q 726 584 776 592"
            fill="none"
            stroke="#ffd9c4"
            strokeOpacity="0.6"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 738 586 Q 744 604 738 622"
            fill="none"
            stroke={CREASE}
            strokeWidth="2"
            strokeLinecap="round"
          />

          <path
            d="M 776 591 C 792 590, 804 598, 800 610 C 792 616, 780 614, 774 604 Z"
            fill="#f8d3c0"
            stroke="#c98a74"
            strokeWidth="1.4"
          />
        </g>

        <g stroke="#ffd166" strokeWidth="3.5" strokeLinecap="round" opacity="0.82" filter="url(#hs-glow)">
          <line x1="744" y1="546" x2="736" y2="528" />
          <line x1="776" y1="540" x2="778" y2="520" />
          <line x1="808" y1="548" x2="820" y2="532" />
          <line x1="748" y1="752" x2="740" y2="770" />
          <line x1="786" y1="756" x2="790" y2="774" />
        </g>
      </motion.g>
    </svg>
  );
}
