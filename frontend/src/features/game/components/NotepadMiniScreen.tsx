import { motion } from 'motion/react';
import { PenLine } from 'lucide-react';
import { useTranslation } from '../../../shared/i18n';
import { AgentRevealSvg } from '../assets/player/AgentRevealSvg';

interface NotepadMiniScreenProps {
  moveText: string;
}

export function NotepadMiniScreen({ moveText }: NotepadMiniScreenProps) {
  const { t } = useTranslation();

  return (
    <motion.aside
      key={moveText}
      initial={{ opacity: 0, x: -24, scale: 0.9, rotate: -4 }}
      animate={{ opacity: 1, x: 0, scale: 1, rotate: -2 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      aria-label={t('game.notepadCam')}
      className="pointer-events-none fixed top-[35%] left-5 z-30 w-52 overflow-hidden rounded-2xl border border-emerald-400/60 bg-[#0b0812]/94 shadow-[0_20px_56px_rgba(0,0,0,0.85),0_0_28px_rgba(0,255,136,0.28)] backdrop-blur-md sm:top-[36%] sm:left-8 sm:w-72 md:left-12 md:w-80 lg:left-16 lg:w-96"
    >

      <div className="flex items-center justify-between border-b border-emerald-400/25 bg-black/60 px-2.5 py-1 sm:px-3.5 sm:py-1.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500 shadow-[0_0_8px_#ff2a55]" />
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-300 sm:text-[10px]">
            {t('game.notepadCam')}
          </span>
        </div>
        <PenLine className="h-3 w-3 text-emerald-400 sm:h-3.5 sm:w-3.5" />
      </div>

      <div className="aspect-[360/230] w-full">
        <AgentRevealSvg moveText={moveText} />
      </div>
    </motion.aside>
  );
}
