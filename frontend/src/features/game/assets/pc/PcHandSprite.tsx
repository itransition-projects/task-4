import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';

export type HandPose =
  | 'idle'
  | 'shake'
  | 'rock'
  | 'paper'
  | 'scissors'
  | 'custom'
  | 'handshake';

export interface PcHandSpriteProps {
  pose?: HandPose;

  moveLabel?: string;
  className?: string;
}

const PORT_X = 968;
const PORT_Y = 460;
const BASE_WRIST_X = 1112;
const BASE_WRIST_Y = 650;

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

  const slack = Math.max(36, 240 - dist * 0.45) + extraBend;

  const cp1x = startX + 125 + slack * 0.55;
  const cp1y = startY + 12 + slack * 0.22;
  const cp2x = targetX + 105 + slack * 0.48;
  const cp2y = targetY + 16 + slack * 0.34;

  return `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;
}

export function PcHandSprite({
  pose = 'idle',
  className,
}: PcHandSpriteProps) {
  const isShaking = pose === 'shake';
  const isHandshake = pose === 'handshake';

  const handX = useMotionValue(0);
  const handY = useMotionValue(0);

  useEffect(() => {
    if (isShaking) {
      const ctrlX = animate(handX, [0, -8, 4, -8, 4, 0], {
        duration: 0.52,
        repeat: Infinity,
        ease: 'easeInOut',
      });
      const ctrlY = animate(handY, [0, -40, 18, -36, 16, 0], {
        duration: 0.52,
        repeat: Infinity,
        ease: 'easeInOut',
      });
      return () => {
        ctrlX.stop();
        ctrlY.stop();
      };
    }

    if (isHandshake) {
      const ctrlX = animate(handX, -145, {
        duration: 0.38,
        ease: 'easeOut',
      });
      const ctrlY = animate(handY, [-14, -28, -14], {
        duration: 0.72,
        repeat: Infinity,
        ease: 'easeInOut',
      });
      return () => {
        ctrlX.stop();
        ctrlY.stop();
      };
    }

    const ctrlX = animate(handX, 0, {
      duration: 0.35,
      ease: 'easeOut',
    });
    const ctrlY = animate(handY, [0, -8, 0], {
      duration: 2.7,
      repeat: Infinity,
      ease: 'easeInOut',
    });
    return () => {
      ctrlX.stop();
      ctrlY.stop();
    };
  }, [handX, handY, isShaking, isHandshake]);

  const mainCableD = useTransform([handX, handY], ([hx, hy]: number[]) =>
    buildCablePath(BASE_WRIST_X + hx, BASE_WRIST_Y + hy, 0, 0),
  );
  const redWireD = useTransform([handX, handY], ([hx, hy]: number[]) =>
    buildCablePath(BASE_WRIST_X + hx, BASE_WRIST_Y + hy, 12, 16),
  );
  const greenWireD = useTransform([handX, handY], ([hx, hy]: number[]) =>
    buildCablePath(BASE_WRIST_X + hx, BASE_WRIST_Y + hy, -11, -12),
  );

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`Computer cable hand in ${pose} pose`}
    >
      <defs>
        <linearGradient id="pch-metal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4c4564" />
          <stop offset="50%" stopColor="#29233a" />
          <stop offset="100%" stopColor="#14111f" />
        </linearGradient>

        <linearGradient id="pch-finger" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5a5175" />
          <stop offset="60%" stopColor="#342d49" />
          <stop offset="100%" stopColor="#1c172b" />
        </linearGradient>

        <linearGradient id="pch-cable" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1c1629" />
          <stop offset="50%" stopColor="#382f4f" />
          <stop offset="100%" stopColor="#14101d" />
        </linearGradient>

        <filter id="pch-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g>
        <motion.path
          d={mainCableD}
          fill="none"
          stroke="url(#pch-cable)"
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
          filter="url(#pch-glow)"
        />
        <motion.path
          d={greenWireD}
          fill="none"
          stroke="#00ff88"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#pch-glow)"
        />

        <circle cx={PORT_X} cy={PORT_Y} r="10" fill="#181326" stroke="#00ff88" strokeWidth="3" />
      </g>

      <motion.g style={{ x: handX, y: handY }}>

        {isShaking && (
          <g stroke="#00ff88" strokeWidth="4" strokeLinecap="round" opacity="0.7" filter="url(#pch-glow)">
            <line x1="930" y1="536" x2="930" y2="574" />
            <line x1="998" y1="518" x2="998" y2="560" />
            <line x1="1062" y1="534" x2="1062" y2="572" />
            <line x1="955" y1="734" x2="955" y2="770" stroke="#ff2a55" />
            <line x1="1030" y1="742" x2="1030" y2="778" stroke="#ff2a55" />
          </g>
        )}

        <g>
          <path
            d="M 1044 612 L 1118 616 C 1134 618, 1138 682, 1118 684 L 1044 688 Z"
            fill="url(#pch-metal)"
            stroke="#00ff88"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect x="1064" y="626" width="12" height="48" rx="4" fill="#ff2a55" />
          <circle cx="1102" cy="650" r="11" fill="#0d0a15" stroke="#00ff88" strokeWidth="2.5" />
          <circle cx="1102" cy="650" r="4" fill="#00ff88" filter="url(#pch-glow)" />
        </g>

        {(pose === 'idle' || pose === 'shake' || pose === 'rock') && (
          <g>

            <path
              d="M 944 590
                 C 914 590, 896 604, 898 622
                 C 900 632, 908 638, 916 640
                 C 902 644, 894 656, 898 670
                 C 902 680, 910 686, 920 688
                 C 908 692, 904 704, 910 716
                 C 916 726, 926 730, 938 728
                 C 932 738, 938 748, 954 750
                 L 986 746
                 L 986 594 Z"
              fill="url(#pch-finger)"
              stroke="#120d1c"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            <path
              d="M 914 638 L 958 638 M 916 686 L 960 686 M 924 726 L 964 726"
              fill="none"
              stroke="#00ff88"
              strokeOpacity="0.65"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M 956 590
                 L 1036 594
                 C 1054 596, 1062 612, 1062 634
                 L 1062 674
                 C 1062 698, 1052 720, 1030 730
                 L 962 742
                 C 946 740, 944 714, 946 686
                 L 948 612 Z"
              fill="url(#pch-metal)"
              stroke={pose === 'rock' ? '#ff2a55' : '#00ff88'}
              strokeWidth="4"
              strokeLinejoin="round"
            />

            <path
              d="M 1018 594
                 C 996 572, 952 570, 928 584
                 C 912 594, 914 612, 930 620
                 C 950 630, 984 628, 1014 620 Z"
              fill="url(#pch-finger)"
              stroke="#00ff88"
              strokeWidth="3"
            />

            <circle
              cx="1008"
              cy="666"
              r="18"
              fill={pose === 'rock' ? '#ff2a55' : '#00ff88'}
              opacity="0.92"
              filter="url(#pch-glow)"
            />
            <circle cx="1008" cy="666" r="7" fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {pose === 'paper' && (
          <g>

            <ellipse cx="945" cy="642" rx="115" ry="92" fill="#00ff88" opacity="0.12" filter="url(#pch-glow)" />

            <path
              d="M 1032 606
                 C 1012 574, 988 544, 968 524
                 C 954 510, 934 522, 942 540
                 C 952 560, 964 580, 970 594
                 C 944 584, 896 566, 852 556
                 C 834 552, 826 572, 844 582
                 C 876 598, 912 610, 936 618
                 C 898 612, 850 606, 814 608
                 C 794 609, 792 632, 812 638
                 C 850 648, 894 652, 930 654
                 C 892 656, 850 660, 824 666
                 C 806 670, 808 692, 828 694
                 C 864 698, 906 696, 942 694
                 C 914 702, 884 712, 868 720
                 C 852 728, 860 748, 880 744
                 C 916 738, 956 728, 992 724
                 L 1044 712 Z"
              fill="url(#pch-finger)"
              stroke="#00ff88"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />

            <g stroke="#00ff88" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round">
              <line x1="888" y1="572" x2="882" y2="594" />
              <line x1="862" y1="612" x2="862" y2="638" />
              <line x1="870" y1="664" x2="872" y2="688" />
              <line x1="908" y1="712" x2="914" y2="732" />
            </g>

            <path
              d="M 956 600
                 L 1046 604
                 C 1060 612, 1062 688, 1046 704
                 L 960 714
                 C 944 694, 942 626, 956 600 Z"
              fill="url(#pch-metal)"
              stroke="#00ff88"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <polygon points="1004,634 1026,657 1004,680 982,657" fill="#00ff88" filter="url(#pch-glow)" />
          </g>
        )}

        {pose === 'scissors' && (
          <g>

            <path
              d="M 968 604
                 C 924 584, 870 558, 826 544
                 C 806 538, 796 560, 816 574
                 C 854 598, 898 618, 928 632
                 C 890 634, 844 640, 810 648
                 C 790 653, 792 676, 814 680
                 C 858 686, 914 680, 964 674 Z"
              fill="url(#pch-finger)"
              stroke="#ff2a55"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            <path
              d="M 832 560 L 920 604 M 822 664 L 918 656"
              fill="none"
              stroke="#ff2a55"
              strokeWidth="3"
              strokeLinecap="round"
              filter="url(#pch-glow)"
            />

            <path
              d="M 954 596
                 L 1048 602
                 C 1062 612, 1062 692, 1046 708
                 L 956 720
                 C 942 698, 940 622, 954 596 Z"
              fill="url(#pch-metal)"
              stroke="#ff2a55"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            <path
              d="M 958 674 C 926 676, 908 690, 914 708 C 918 718, 928 722, 938 722 C 924 728, 926 742, 940 748 L 976 744 Z"
              fill="url(#pch-finger)"
              stroke="#120d1c"
              strokeWidth="3"
            />
            <circle cx="1006" cy="656" r="15" fill="#ff2a55" filter="url(#pch-glow)" />
          </g>
        )}

        {pose === 'custom' && (
          <g>

            <path
              d="M 948 606
                 L 1048 606
                 C 1062 616, 1062 690, 1046 706
                 L 952 718
                 C 934 704, 932 630, 948 606 Z"
              fill="url(#pch-metal)"
              stroke="#00ff88"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            <path
              d="M 952 622 C 916 622, 892 642, 898 666 C 902 684, 926 694, 954 692"
              fill="none"
              stroke="#5a5175"
              strokeWidth="20"
              strokeLinecap="round"
            />
            <path
              d="M 952 692 C 912 706, 882 698, 868 678"
              fill="none"
              stroke="#00ff88"
              strokeWidth="3"
              strokeLinecap="round"
              filter="url(#pch-glow)"
            />
          </g>
        )}

        {pose === 'handshake' && (
          <g>

            <path
              d="M 994 612
                 C 972 586, 948 562, 928 552
                 C 912 544, 898 560, 908 576
                 C 918 594, 928 606, 930 614
                 L 826 616
                 C 806 617, 802 638, 818 644
                 C 802 648, 800 668, 818 674
                 C 808 680, 810 698, 828 702
                 C 822 710, 826 724, 844 724
                 L 946 724
                 L 1018 712 Z"
              fill="url(#pch-finger)"
              stroke="#00ff88"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />

            <path
              d="M 818 644 L 912 644 M 818 674 L 914 674 M 828 702 L 918 702"
              fill="none"
              stroke="#00ff88"
              strokeOpacity="0.6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <path
              d="M 954 606
                 L 1048 606
                 C 1062 616, 1062 690, 1046 704
                 L 954 714
                 C 940 692, 940 628, 954 606 Z"
              fill="url(#pch-metal)"
              stroke="#ffd166"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            <circle cx="818" cy="664" r="24" fill="#ffd166" opacity="0.28" filter="url(#pch-glow)" />
          </g>
        )}
      </motion.g>
    </svg>
  );
}
