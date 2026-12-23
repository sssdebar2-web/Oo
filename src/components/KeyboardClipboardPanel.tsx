import React, { useMemo, useState } from 'react';
import { ClipboardPaste, Pin, Trash2 } from 'lucide-react';
import { ClipboardItem, KeyboardTheme } from '../types';
import { formatDayLabel, formatShortTime } from '../utils/feedback';

interface KeyboardClipboardPanelProps {
  theme: KeyboardTheme;
  items: ClipboardItem[];
  heightPx: number;
  onInsert: (text: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onReadSystemClipboard: () => void;
  onClearToday: () => void;
  onClose: () => void;
}

export const KeyboardClipboardPanel: React.FC<KeyboardClipboardPanelProps> = ({
  theme,
  items,
  heightPx,
  onInsert,
  onTogglePin,
  onDelete,
  onReadSystemClipboard,
  onClearToday,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | 'pinned'>('all');

  const filtered = useMemo(() => {
    const base = filter === 'pinned' ? items.filter((i) => i.pinned) : items;
    return [...base].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAt - a.createdAt;
    });
  }, [items, filter]);

  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const cardBg = theme.isDark ? 'rgba(255,255,255,0.06)' : theme.keyBg;

  return (
    <div
      className="flex flex-col w-full select-none"
      style={{ height: `${heightPx}px`, color: theme.keyText }}
    >
      {/* Header actions */}
      <div className="flex items-center justify-between gap-2 px-2.5 pt-2 pb-1.5">
        <div className="flex items-center gap-1 p-0.5 rounded-lg" style={{ backgroundColor: subtleBg }}>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap"
            style={{
              backgroundColor: filter === 'all' ? theme.keyBg : 'transparent',
              color: filter === 'all' ? theme.keyText : theme.keyHintText,
            }}
          >
            All ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pinned')}
            className="px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap"
            style={{
              backgroundColor: filter === 'pinned' ? theme.keyBg : 'transparent',
              color: filter === 'pinned' ? theme.keyText : theme.keyHintText,
            }}
          >
            Pinned
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onReadSystemClipboard}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-opacity active:opacity-80"
            style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            Capture
          </button>
          {items.some((i) => !i.pinned) && (
            <button
              type="button"
              onClick={onClearToday}
              aria-label="Clear unpinned clipboard history"
              className="p-1.5 rounded-lg transition-opacity active:opacity-75"
              style={{ backgroundColor: subtleBg, color: theme.keyHintText }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Items list */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-1.5">
        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-full text-center px-4 gap-1"
            style={{ color: theme.keyHintText }}
          >
            <p className="text-xs font-medium">No clipboard history yet</p>
            <p className="text-[11px] opacity-80">
              Anything you copy today will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between p-2.5 rounded-xl border transition-opacity"
                style={{
                  backgroundColor: cardBg,
                  borderColor: item.pinned
                    ? theme.accentBg
                    : theme.isDark
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(0,0,0,0.08)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onInsert(item.text)}
                  className="text-left text-xs leading-snug line-clamp-2 font-bengali w-full hover:opacity-80"
                  style={{ color: theme.keyText }}
                >
                  {item.text}
                </button>
                <div className="flex items-center justify-between mt-1.5 pt-1 border-t" style={{ borderColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
                  <span className="text-[10px] font-mono-tabular" style={{ color: theme.keyHintText }}>
                    {formatDayLabel(item.createdAt)} · {formatShortTime(item.createdAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onTogglePin(item.id)}
                      aria-label={item.pinned ? 'Unpin item' : 'Pin item'}
                      className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ color: item.pinned ? theme.accentBg : theme.keyHintText }}
                    >
                      <Pin className="w-3.5 h-3.5" fill={item.pinned ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label="Delete item"
                      className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ color: theme.keyHintText }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom close bar */}
      <div
        className="flex items-center justify-between px-2.5 py-1.5 border-t"
        style={{ borderColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="px-4 h-9 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={{ backgroundColor: theme.specialKeyBg, color: theme.specialKeyText }}
        >
          Back to Keys
        </button>
        <span className="text-[11px]" style={{ color: theme.keyHintText }}>
          Tap any snippet to insert
        </span>
      </div>
    </div>
  );
};
