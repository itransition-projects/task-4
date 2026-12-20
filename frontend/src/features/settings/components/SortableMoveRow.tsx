import { useSortable } from '@dnd-kit/sortable';
import { GripVertical, Trash2 } from 'lucide-react';
import { useTranslation } from '../../../shared/i18n';

interface SortableMoveRowProps {
  id: string;
  index: number;
  value: string;
  beats: string[];
  canRemove: boolean;
  onChange: (value: string) => void;
  onRemove: () => void;
}

export function SortableMoveRow({
  id,
  index,
  value,
  beats,
  canRemove,
  onChange,
  onRemove,
}: SortableMoveRowProps) {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: transform
      ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)`
      : undefined,
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded-xl border px-2 py-2 transition-colors sm:gap-3 sm:px-3 sm:py-2.5 ${
        isDragging
          ? 'z-30 border-emerald-400 bg-[#1a132b] shadow-[0_12px_30px_rgba(0,255,136,0.22)]'
          : 'border-white/10 bg-black/35 hover:border-white/20'
      }`}
    >

      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="cursor-grab touch-none rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-emerald-300 active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span className="w-5 text-center font-mono text-xs font-bold text-zinc-500">
        {index + 1}
      </span>

      <div className="min-w-0 flex-1">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t('settings.movePlaceholder')}
          className="w-full rounded-lg border border-white/10 bg-black/45 px-2.5 py-1.5 font-mono text-xs font-semibold text-white outline-none transition focus:border-emerald-400 sm:px-3 sm:text-sm"
        />

        {beats.length > 0 && (
          <p className="mt-1 truncate font-mono text-[11px] text-zinc-400">
            <span className="text-emerald-400">{t('settings.beats')}</span>{' '}
            {beats.join(', ')}
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={!canRemove}
        onClick={onRemove}
        aria-label="Remove move"
        className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/20 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
