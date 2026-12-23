import React, { useState } from 'react';
import { Plus, Pin, Trash2, Check } from 'lucide-react';
import { KeyboardTheme, NoteItem } from '../types';
import { formatShortTime } from '../utils/feedback';

interface KeyboardNotepadPanelProps {
  theme: KeyboardTheme;
  notes: NoteItem[];
  heightPx: number;
  onInsertNote: (text: string) => void;
  onAddNote: (title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}

export const KeyboardNotepadPanel: React.FC<KeyboardNotepadPanelProps> = ({
  theme,
  notes,
  heightPx,
  onInsertNote,
  onAddNote,
  onDeleteNote,
  onTogglePin,
  onClose,
}) => {
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSave = () => {
    const clean = content.trim();
    if (!clean) return;
    onAddNote(title.trim() || clean.slice(0, 28), clean);
    setTitle('');
    setContent('');
    setCreating(false);
  };

  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });

  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const cardBg = theme.isDark ? 'rgba(255,255,255,0.06)' : theme.keyBg;

  return (
    <div
      className="flex flex-col w-full select-none"
      style={{ height: `${heightPx}px`, color: theme.keyText }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-2.5 pt-2 pb-1.5">
        <span className="text-xs font-semibold">Quick Notepad · {notes.length}</span>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap"
          style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
        >
          <Plus className="w-3.5 h-3.5" />
          {creating ? 'View Notes' : 'New Note'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-1.5">
        {creating ? (
          <div className="flex flex-col gap-2 h-full">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title (optional)"
              className="w-full px-3 py-2 rounded-xl text-xs font-medium outline-none"
              style={{ backgroundColor: subtleBg, color: theme.keyText }}
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note in English or বাংলা..."
              className="flex-1 w-full px-3 py-2 rounded-xl text-xs resize-none outline-none font-bengali"
              style={{ backgroundColor: subtleBg, color: theme.keyText }}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{ backgroundColor: subtleBg, color: theme.keyHintText }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!content.trim()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-medium disabled:opacity-40"
                style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
              >
                <Check className="w-3.5 h-3.5" />
                Save Note
              </button>
            </div>
          </div>
        ) : sortedNotes.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-full text-center px-4 gap-1"
            style={{ color: theme.keyHintText }}
          >
            <p className="text-xs font-medium">No saved notes yet</p>
            <p className="text-[11px] opacity-80">Tap New Note to save addresses, replies, or ideas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {sortedNotes.map((note) => (
              <div
                key={note.id}
                className="flex flex-col justify-between p-2.5 rounded-xl border"
                style={{
                  backgroundColor: cardBg,
                  borderColor: note.pinned
                    ? theme.accentBg
                    : theme.isDark
                      ? 'rgba(255,255,255,0.08)'
                      : 'rgba(0,0,0,0.08)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onInsertNote(note.content)}
                  className="text-left w-full hover:opacity-80"
                >
                  <div className="text-xs font-semibold truncate font-bengali">{note.title}</div>
                  <div
                    className="text-[11px] line-clamp-2 mt-0.5 font-bengali opacity-80"
                    style={{ color: theme.keyText }}
                  >
                    {note.content}
                  </div>
                </button>
                <div
                  className="flex items-center justify-between mt-1.5 pt-1 border-t"
                  style={{ borderColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}
                >
                  <span className="text-[10px] font-mono-tabular" style={{ color: theme.keyHintText }}>
                    {formatShortTime(note.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onTogglePin(note.id)}
                      aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                      className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ color: note.pinned ? theme.accentBg : theme.keyHintText }}
                    >
                      <Pin className="w-3.5 h-3.5" fill={note.pinned ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label="Delete note"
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
          Tap any note to insert
        </span>
      </div>
    </div>
  );
};
