import { useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { motion } from 'motion/react';
import { AlertTriangle, Plus, RotateCcw, Save, X } from 'lucide-react';
import { useTranslation, type TranslationKey } from '../../../shared/i18n';
import { DEFAULT_MOVES } from '../../game/types/game.types';
import { generateNiceMoveName } from '../utils/moveNameGenerator';
import { getMovesBeatenBy, validateMovesList } from '../utils/rulesHelper';
import { SortableMoveRow } from './SortableMoveRow';

interface MoveItem {
  id: string;
  name: string;
}

interface SettingsModalProps {
  initialMoves: string[];
  onSave: (moves: string[]) => void;
  onClose: () => void;
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function SettingsModal({
  initialMoves,
  onSave,
  onClose,
}: SettingsModalProps) {
  const { t } = useTranslation();

  const [items, setItems] = useState<MoveItem[]>(() =>
    initialMoves.map((name) => ({ id: createId(), name })),
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const moveNames = useMemo(() => items.map((i) => i.name), [items]);
  const validationError = useMemo(
    () => validateMovesList(moveNames),
    [moveNames],
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItems((prev) => {
      const oldIndex = prev.findIndex((item) => item.id === active.id);
      const newIndex = prev.findIndex((item) => item.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleAddMoves = (count: number) => {
    setItems((prev) => {
      const next = [...prev];
      const names = prev.map((i) => i.name);

      for (let i = 0; i < count; i++) {
        const niceName = generateNiceMoveName(names);
        names.push(niceName);
        next.push({ id: createId(), name: niceName });
      }

      return next;
    });
  };

  const handleChangeName = (id: string, value: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, name: value } : item)),
    );
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetClassic = () => {
    setItems(DEFAULT_MOVES.map((name) => ({ id: createId(), name })));
  };

  const handleSave = () => {
    if (validationError) return;
    onSave(items.map((item) => item.name.trim()));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-xl flex-col rounded-2xl border border-emerald-400/35 bg-[#0e0a17] p-4 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:max-h-[88dvh] sm:p-6"
      >

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="settings-title"
              className="font-display text-xl uppercase tracking-wider text-white sm:text-2xl"
            >
              {t('settings.title')}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {t('settings.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 transition hover:border-rose-400/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-white/10 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddMoves(2)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500/25 sm:px-3 sm:text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('settings.addTwo')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddMoves(1)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 transition hover:bg-white/10 sm:px-3 sm:text-xs"
            >
              <span>{t('settings.addOne')}</span>
            </button>

            <button
              type="button"
              onClick={handleResetClassic}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 transition hover:border-rose-400/50 hover:text-white sm:px-3 sm:text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('settings.resetClassic')}</span>
            </button>
          </div>

          <span
            className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
              items.length >= 3 && items.length % 2 === 1
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {t('settings.countBadge', { count: items.length })}
          </span>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{t(`errors.${validationError}` as TranslationKey)}</span>
          </div>
        )}

        <div className="cyber-scroll mt-3 flex-1 space-y-2 overflow-y-auto pr-2">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              {items.map((item, index) => (
                <SortableMoveRow
                  key={item.id}
                  id={item.id}
                  index={index}
                  value={item.name}
                  beats={
                    validationError ? [] : getMovesBeatenBy(moveNames, index)
                  }
                  canRemove={items.length > 1}
                  onChange={(val) => handleChangeName(item.id, val)}
                  onRemove={() => handleRemove(item.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 transition hover:bg-white/10"
          >
            {t('common.cancel')}
          </button>

          <button
            type="button"
            disabled={validationError !== null}
            onClick={handleSave}
            className="clip-cyber inline-flex cursor-pointer items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 px-5 py-2.5 font-display text-xs uppercase tracking-widest text-white shadow-[0_0_20px_rgba(255,42,85,0.4)] transition hover:from-rose-500 hover:to-pink-500 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Save className="h-4 w-4" />
            <span>{t('common.save')}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
