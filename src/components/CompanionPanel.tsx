import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  ImagePlus,
  Pencil,
  Pin,
  Plus,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { HEIGHT_PRESETS } from '../data/layouts';
import { KEYBOARD_THEMES } from '../data/themes';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  ClipboardItem,
  CompanionTab,
  KeyboardSettings,
  NoteItem,
} from '../types';
import { formatDayLabel, formatShortTime, isSameLocalDay } from '../utils/feedback';

interface CompanionPanelProps {
  activeTab: CompanionTab;
  onChangeTab: (tab: CompanionTab) => void;
  settings: KeyboardSettings;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  notes: NoteItem[];
  onAddNote: (title: string, content: string) => void;
  onUpdateNote: (id: string, title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
  onToggleNotePin: (id: string) => void;
  clipboardItems: ClipboardItem[];
  onInsertText: (text: string) => void;
  onCopyText: (text: string, source: ClipboardItem['source']) => void;
  onToggleClipboardPin: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
  onClearUnpinnedClipboard: () => void;
  onReadSystemClipboard: () => void;
  onSavePermanentDefault: () => void;
}

export const CompanionPanel: React.FC<CompanionPanelProps> = ({
  activeTab,
  onChangeTab,
  settings,
  onUpdateSettings,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onToggleNotePin,
  clipboardItems,
  onInsertText,
  onCopyText,
  onToggleClipboardPin,
  onDeleteClipboard,
  onClearUnpinnedClipboard,
  onReadSystemClipboard,
  onSavePermanentDefault,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [noteSearch, setNoteSearch] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [showNoteForm, setShowNoteForm] = useState(false);

  const [clipSearch, setClipSearch] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const tabs: { id: CompanionTab; label: string }[] = [
    { id: 'notes', label: `Notes` },
    { id: 'clipboard', label: `Clipboard` },
    { id: 'themes', label: `Themes & Size` },
    { id: 'default', label: `Set Default` },
  ];

  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    return [...notes]
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, noteSearch]);

  const { pinnedClips, todayClips, earlierClips } = useMemo(() => {
    const q = clipSearch.trim().toLowerCase();
    const list = clipboardItems
      .filter((c) => !q || c.text.toLowerCase().includes(q))
      .sort((a, b) => b.createdAt - a.createdAt);
    const now = Date.now();
    return {
      pinnedClips: list.filter((c) => c.pinned),
      todayClips: list.filter((c) => !c.pinned && isSameLocalDay(c.createdAt, now)),
      earlierClips: list.filter((c) => !c.pinned && !isSameLocalDay(c.createdAt, now)),
    };
  }, [clipboardItems, clipSearch]);

  const submitNote = () => {
    const clean = noteContent.trim();
    if (!clean) return;
    const cleanTitle = noteTitle.trim() || clean.slice(0, 32);
    if (editingNoteId) {
      onUpdateNote(editingNoteId, cleanTitle, clean);
    } else {
      onAddNote(cleanTitle, clean);
    }
    setNoteTitle('');
    setNoteContent('');
    setEditingNoteId(null);
    setShowNoteForm(false);
  };

  const startEditNote = (note: NoteItem) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setShowNoteForm(true);
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 2.5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ customWallpaper: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const todayCount = clipboardItems.filter((c) => isSameLocalDay(c.createdAt, Date.now())).length;

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      {/* Segmented Tab Bar */}
      <div className="flex items-center gap-1 p-1.5 bg-slate-100/90 border-b border-slate-200">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`flex-1 px-2 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Saved Notepad</h2>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {notes.length} saved · Auto-stored locally
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (showNoteForm && !editingNoteId) {
                    setShowNoteForm(false);
                  } else {
                    setEditingNoteId(null);
                    setNoteTitle('');
                    setNoteContent('');
                    setShowNoteForm(true);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#1A73E8] text-white hover:bg-[#1558B0] transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                New Note
              </button>
            </div>

            {showNoteForm && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title (optional)"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 outline-none focus:border-[#1A73E8]"
                />
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  rows={4}
                  placeholder="Write a note in English or বাংলা to save and reuse anytime..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 font-bengali outline-none resize-none focus:border-[#1A73E8]"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNoteForm(false);
                      setEditingNoteId(null);
                      setNoteTitle('');
                      setNoteContent('');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={submitNote}
                    disabled={!noteContent.trim()}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {editingNoteId ? 'Update Note' : 'Save Note'}
                  </button>
                </div>
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={noteSearch}
                onChange={(e) => setNoteSearch(e.target.value)}
                placeholder="Search saved notes..."
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:bg-white focus:border-[#1A73E8]"
              />
              {noteSearch && (
                <button
                  type="button"
                  onClick={() => setNoteSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {filteredNotes.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                No notes match yet. Save frequent replies, addresses, or ideas here.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                {filteredNotes.map((note) => (
                  <div key={note.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 font-bengali">
                        {note.title}
                      </h3>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleNotePin(note.id)}
                          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                          className={`p-1.5 rounded-md hover:bg-slate-100 ${
                            note.pinned ? 'text-[#1A73E8]' : 'text-slate-400'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" fill={note.pinned ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditNote(note)}
                          aria-label="Edit note"
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(note.id)}
                          aria-label="Delete note"
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-slate-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed font-bengali">
                      {note.content}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400 font-mono-tabular">
                        {note.pinned ? 'Pinned · ' : ''}
                        {formatDayLabel(note.updatedAt)} · {formatShortTime(note.updatedAt)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onCopyText(note.content, 'note')}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          Copy
                        </button>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => onInsertText(note.content)}
                          className="text-xs font-medium text-[#1A73E8] hover:underline"
                        >
                          Insert
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* CLIPBOARD HISTORY TAB */}
        {activeTab === 'clipboard' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Clipboard History</h2>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {todayCount} copied today · {clipboardItems.length} total saved
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onReadSystemClipboard}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1A73E8] text-white hover:bg-[#1558B0] whitespace-nowrap"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Capture
                </button>
                {clipboardItems.some((c) => !c.pinned) && (
                  <button
                    type="button"
                    onClick={onClearUnpinnedClipboard}
                    title="Clear unpinned items"
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={clipSearch}
                onChange={(e) => setClipSearch(e.target.value)}
                placeholder="Search copied text from today..."
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:bg-white focus:border-[#1A73E8]"
              />
              {clipSearch && (
                <button
                  type="button"
                  onClick={() => setClipSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {[
              { title: 'Pinned', list: pinnedClips },
              { title: 'Copied Today', list: todayClips },
              { title: 'Earlier', list: earlierClips },
            ].map(
              (group) =>
                group.list.length > 0 && (
                  <div key={group.title} className="space-y-1">
                    <h3 className="text-xs font-semibold text-slate-500">{group.title}</h3>
                    <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                      {group.list.map((item) => (
                        <div key={item.id} className="py-3 space-y-1.5">
                          <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap font-bengali">
                            {item.text}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-400 font-mono-tabular">
                              {formatShortTime(item.createdAt)} · {item.text.length} chars
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onInsertText(item.text)}
                                className="text-xs font-medium text-[#1A73E8] hover:underline"
                              >
                                Insert
                              </button>
                              <button
                                type="button"
                                onClick={() => onCopyText(item.text, 'manual')}
                                aria-label="Copy again"
                                className="p-1 text-slate-400 hover:text-slate-700"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onAddNote(item.text.slice(0, 28), item.text)}
                                title="Save to Notepad"
                                className="text-[11px] font-medium text-slate-500 hover:text-slate-900"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleClipboardPin(item.id)}
                                aria-label={item.pinned ? 'Unpin' : 'Pin'}
                                className={`p-1 ${item.pinned ? 'text-[#1A73E8]' : 'text-slate-400 hover:text-slate-700'}`}
                              >
                                <Pin className="w-3.5 h-3.5" fill={item.pinned ? 'currentColor' : 'none'} />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteClipboard(item.id)}
                                aria-label="Delete clipboard entry"
                                className="p-1 text-slate-400 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
            )}

            {pinnedClips.length === 0 && todayClips.length === 0 && earlierClips.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
                Nothing copied yet today. Click Copy on any text or press Ctrl+C inside the typing box.
              </div>
            )}
          </>
        )}

        {/* THEMES & SIZE TAB */}
        {activeTab === 'themes' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-base font-semibold text-slate-900">Keyboard Themes</h2>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleWallpaperUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    Custom Photo
                  </button>
                  {settings.customWallpaper && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ customWallpaper: null })}
                      className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-red-600"
                      aria-label="Remove wallpaper"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {KEYBOARD_THEMES.map((t) => {
                  const active = settings.themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdateSettings({ themeId: t.id })}
                      className={`flex flex-col justify-between p-2.5 rounded-xl border-2 text-left transition-transform active:scale-95 h-[76px] ${
                        active ? 'border-[#1A73E8]' : 'border-transparent hover:border-slate-300'
                      }`}
                      style={{ background: t.gradientBg || t.trayBg }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold truncate" style={{ color: t.keyText }}>
                          {t.name}
                        </span>
                        {active && (
                          <span className="flex items-center justify-center w-4 h-4 rounded-full bg-[#1A73E8] text-white shrink-0">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <span className="h-3.5 flex-1 rounded-sm" style={{ backgroundColor: t.keyBg }} />
                        <span className="h-3.5 flex-1 rounded-sm" style={{ backgroundColor: t.keyBg }} />
                        <span className="h-3.5 flex-1 rounded-sm" style={{ backgroundColor: t.keyBg }} />
                        <span className="h-3.5 w-6 rounded-sm" style={{ backgroundColor: t.accentBg }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Keyboard Height</h3>
                <span className="text-sm font-semibold text-[#1A73E8] font-mono-tabular">
                  {Math.round(settings.heightScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={72}
                max={136}
                step={2}
                value={Math.round(settings.heightScale * 100)}
                onChange={(e) => onUpdateSettings({ heightScale: Number(e.target.value) / 100 })}
                className="w-full accent-[#1A73E8] cursor-pointer"
              />
              <div className="grid grid-cols-5 gap-1">
                {HEIGHT_PRESETS.map((p) => {
                  const active = Math.abs(settings.heightScale - p.scale) < 0.04;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onUpdateSettings({ heightScale: p.scale })}
                      className={`py-1.5 rounded-lg text-[11px] font-medium ${
                        active
                          ? 'bg-[#1A73E8] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {p.label.replace('Extra ', 'X-')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Preferences</h3>
              {[
                { key: 'showNumberRow' as const, label: 'Number row on top' },
                { key: 'showKeyBorders' as const, label: 'Key borders' },
                { key: 'showKeyPopup' as const, label: 'Popup preview bubble on tap' },
                { key: 'soundEnabled' as const, label: 'Keypress sound' },
                { key: 'hapticEnabled' as const, label: 'Vibration on keypress' },
                { key: 'autoCapitalize' as const, label: 'Auto-capitalize sentences' },
                { key: 'doubleSpacePeriod' as const, label: 'Double-space for . / ।' },
              ].map((pref) => {
                const on = Boolean(settings[pref.key]);
                return (
                  <button
                    key={pref.key}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ [pref.key]: !on } as Partial<KeyboardSettings>)
                    }
                    className="flex items-center justify-between w-full py-1.5 text-left"
                  >
                    <span className="text-xs text-slate-700">{pref.label}</span>
                    <span
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        on ? 'bg-[#1A73E8]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          on ? 'translate-x-4' : 'translate-x-1'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SET DEFAULT TAB */}
        {activeTab === 'default' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-900">Permanent Default Setup</h2>
              <p className="text-xs text-slate-600 leading-relaxed font-bengali">
                আপনার পছন্দ করা ভাষা, থিম এবং কীবোর্ডের সাইজ স্থায়ীভাবে সেভ করে রাখুন এবং মোবাইলে অ্যাপ হিসেবে ইনস্টল করুন।
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Default Language</span>
                <span className="font-semibold text-slate-900 font-bengali">
                  {settings.language === 'en'
                    ? 'English'
                    : settings.language === 'bn-phonetic'
                      ? 'English → বাংলা (Phonetic)'
                      : 'বাংলা (Native)'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Default Theme</span>
                <span className="font-semibold text-slate-900">
                  {KEYBOARD_THEMES.find((t) => t.id === settings.themeId)?.name}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Keyboard Height</span>
                <span className="font-semibold text-slate-900 font-mono-tabular">
                  {Math.round(settings.heightScale * 100)}%
                </span>
              </div>
              <button
                type="button"
                onClick={onSavePermanentDefault}
                className="w-full py-2.5 rounded-lg bg-[#1A73E8] text-white text-xs font-semibold hover:bg-[#1558B0] transition-colors"
              >
                {settings.isDefaultPinned
                  ? 'Permanent Default Saved'
                  : 'Save as Permanent Default'}
              </button>
              {settings.permanentDefaultSavedAt && (
                <p className="text-[11px] text-slate-500 text-center font-mono-tabular">
                  Pinned on {formatDayLabel(settings.permanentDefaultSavedAt)} at{' '}
                  {formatShortTime(settings.permanentDefaultSavedAt)}
                </p>
              )}
            </div>

            {/* PWA Install Action */}
            {!isInstalled && (
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Smartphone className="w-4 h-4 text-[#1A73E8]" />
                  Install as Mobile App
                </div>
                {isInstallable ? (
                  <button
                    type="button"
                    onClick={install}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Install BornoBoard on Phone
                  </button>
                ) : isIOS ? (
                  <p className="text-xs text-slate-700 leading-relaxed">
                    On iPhone / iPad Safari: tap <strong>Share</strong> then choose{' '}
                    <strong>Add to Home Screen</strong> to pin BornoBoard permanently.
                  </p>
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Open browser menu and tap <strong>Install app</strong> /{' '}
                    <strong>Add to Home screen</strong> to launch BornoBoard full-screen anytime.
                  </p>
                )}
              </div>
            )}

            <div className="pt-2 space-y-2 text-xs text-slate-600 leading-relaxed">
              <h3 className="font-semibold text-slate-900">Android System Keyboard Steps</h3>
              <p className="font-bengali">
                ওয়েব অ্যাপ সরাসরি ফোনের সিস্টেম কীবোর্ড পরিবর্তন করতে পারে না। WhatsApp বা অন্য সব অ্যাপে স্থায়ীভাবে বাংলা কীবোর্ড ব্যবহার করতে:
              </p>
              <ol className="list-decimal pl-4 space-y-1 text-slate-700">
                <li>Open phone <strong>Settings</strong> → <strong>System</strong> → <strong>Languages & input</strong>.</li>
                <li>Tap <strong>On-screen keyboard</strong> → <strong>Manage keyboards</strong>.</li>
                <li>Enable your preferred English/Bengali keyboard and set it as default input method.</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
