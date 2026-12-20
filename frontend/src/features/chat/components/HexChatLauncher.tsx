import { useState } from 'react';
import { motion } from 'motion/react';
import { useTranslation } from '../../../shared/i18n';
import { HexChatAvatar } from './HexChatAvatar';

interface HexChatLauncherProps {
  onClick?: () => void;
}

export function HexChatLauncher({ onClick }: HexChatLauncherProps) {
  const { t } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="fixed right-3 bottom-[calc(7rem+env(safe-area-inset-bottom))] z-40 sm:right-9 sm:bottom-9 md:right-12 md:bottom-11 lg:right-14 lg:bottom-12">
      <motion.button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.08, y: -4 }}
        whileTap={{ scale: 0.94 }}
        aria-label={t('chat.openButton')}
        title={t('chat.openButton')}
        className="group relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-visible rounded-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:h-28 sm:w-28 md:h-32 md:w-32 lg:h-36 lg:w-36"
      >
        <HexChatAvatar
          isHovered={isHovered}
          className="h-full w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.82)]"
        />

        <span
          aria-hidden="true"
          className="absolute right-1 bottom-1 h-3 w-3 rounded-full border-2 border-[#09060d] bg-emerald-400 shadow-[0_0_12px_#00ff88] sm:right-3 sm:bottom-3 sm:h-4 sm:w-4 md:right-3.5 md:bottom-3.5 md:h-4.5 md:w-4.5"
        />
      </motion.button>
    </div>
  );
}
