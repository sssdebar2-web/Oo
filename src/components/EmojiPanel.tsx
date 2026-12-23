import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ClipboardPaste,
  Clock,
  Delete,
  ImagePlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_EMOJIS, EMOJI_CATEGORIES } from '../data/emojis';
import { KeyboardTheme, SavedCustomEmoji } from '../types';

interface EmojiPanelProps {
  theme: KeyboardTheme;
  recentEmojis: string[];
  savedEmojis: SavedCustomEmoji[];
  heightPx: number;
  onSelectEmoji: (emoji: string) => void;
  onSelectSavedSticker: (item: SavedCustomEmoji) => void;
  onAddSavedEmojis: (items: Omit<SavedCustomEmoji, 'id' | 'createdAt'>[]) => void;
  onDeleteSavedEmoji: (id: string) => void;
  onNotify: (msg: string) => void;
  onBackspace: () => void;
  onClose: () => void;
}

const THIRD_PARTY_SOURCES = ['WhatsApp', 'Telegram', 'Instagram', 'Web / App'];

function splitGraphemes(input: string): string[] {
  const trimmed = input.trim();
  if (!trimmed) return [];
  // Keep multi-character kaomoji or text phrases intact if they contain letters/brackets
  if (/[a-zA-Z0-9()[\]{}︵‿◕づงツ]/.test(trimmed)) {
    return [trimmed];
  }
  try {
    const Seg = (Intl as unknown as { Segmenter?: new (loc: string, opt: { granularity: string }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
    if (Seg) {
      const seg = new Seg('en', { granularity: 'grapheme' });
      const parts = Array.from(seg.segment(trimmed))
        .map((s) => s.segment.trim())
        .filter(Boolean);
      return Array.from(new Set(parts));
    }
  } catch {
    // Fallback below
  }
  return Array.from(new Set(Array.from(trimmed).filter((ch) => ch.trim())));
}

function resizeStickerToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image load failed'));
      img.onload = () => {
        const maxDim = 96;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const EmojiPanel: React.FC<EmojiPanelProps> = ({
  theme,
  recentEmojis,
  savedEmojis,
  heightPx,
  onSelectEmoji,
  onSelectSavedSticker,
  onAddSavedEmojis,
  onDeleteSavedEmoji,
  onNotify,
  onBackspace,
  onClose,
}) => {
  const [activeCat, setActiveCat] = useState<string>(
    recentEmojis.length > 0 ? 'recent' : 'smileys'
  );
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importLabel, setImportLabel] = useState('');
  const [importSource, setImportSource] = useState('WhatsApp');
  const fileRef = useRef<HTMLInputElement>(null);

  const displayedEmojis = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      const builtIn = ALL_EMOJIS.filter((e) => e.keywords.toLowerCase().includes(q)).map(
        (e) => e.char
      );
      const customMatches = savedEmojis
        .filter(
          (s) =>
            s.kind === 'emoji' &&
            (s.label.toLowerCase().includes(q) ||
              s.source.toLowerCase().includes(q) ||
              s.value.includes(q))
        )
        .map((s) => s.value);
      return Array.from(new Set([...customMatches, ...builtIn]));
    }
    if (activeCat === 'recent') {
      return recentEmojis;
    }
    return EMOJI_CATEGORIES.find((c) => c.id === activeCat)?.emojis.map((e) => e.char) || [];
  }, [activeCat, search, recentEmojis, savedEmojis]);

  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  const handleSaveTextEmojis = (rawText?: string, forceSource?: string) => {
    const textVal = (rawText ?? importInput).trim();
    if (!textVal) {
      onNotify('Paste or type an emoji first');
      return;
    }
    const tokens = splitGraphemes(textVal);
    if (tokens.length === 0) return;

    const src = forceSource || importSource;
    const customLabel = importLabel.trim();

    onAddSavedEmojis(
      tokens.slice(0, 20).map((tok) => ({
        kind: 'emoji' as const,
        value: tok,
        label: customLabel || tok,
        source: src,
      }))
    );

    setImportInput('');
    setImportLabel('');
    setShowImport(false);
    setActiveCat('saved');
    setSearch('');
  };

  const handlePasteFromThirdParty = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText || !clipText.trim()) {
        onNotify('Clipboard empty — copy an emoji from any app first');
        return;
      }
      setImportInput(clipText.trim());
      handleSaveTextEmojis(clipText.trim(), importSource);
    } catch {
      setShowImport(true);
      onNotify('Paste the copied emoji in the box below');
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      onNotify('Choose an image under 4MB');
      return;
    }
    try {
      const dataUrl = await resizeStickerToDataUrl(file);
      const cleanName =
        importLabel.trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 18) || 'Sticker';
      onAddSavedEmojis([
        {
          kind: 'image',
          value: dataUrl,
          label: cleanName,
          source: importSource,
        },
      ]);
      setImportLabel('');
      setShowImport(false);
      setActiveCat('saved');
      setSearch('');
    } catch {
      onNotify('Could not load sticker image');
    } finally {
      e.target.value = '';
    }
  };

  const isSavedTab = activeCat === 'saved' && !search;

  return (
    <div
      className="flex flex-col w-full select-none"
      style={{ height: `${heightPx}px`, color: theme.keyText }}
    >
      {/* Search row + Save from 3rd-party app trigger */}
      <div className="flex items-center gap-1.5 px-2 pt-1.5 pb-1">
        <div
          className="flex items-center flex-1 gap-2 px-3 h-9 rounded-full min-w-0"
          style={{ backgroundColor: subtleBg }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: theme.keyHintText }} />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value) setShowImport(false);
            }}
            placeholder="Search emoji or saved..."
            className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
            style={{ color: theme.keyText }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear emoji search"
              className="p-0.5 rounded-full"
            >
              <X className="w-3.5 h-3.5" style={{ color: theme.keyHintText }} />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setShowImport((v) => !v);
            setManageMode(false);
          }}
          className="flex items-center gap-1 px-2.5 h-9 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap transition-opacity active:opacity-80"
          style={{
            backgroundColor: showImport ? theme.accentBg : subtleBg,
            color: showImport ? theme.accentText : theme.keyText,
          }}
          title="Save emoji or sticker from third-party apps"
        >
          {showImport ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showImport ? 'Close' : 'Import'}</span>
        </button>
      </div>

      {/* Category tabs (includes Saved / 3rd-party tab!) */}
      {!search && !showImport && (
        <div className="flex items-center gap-1 px-2 pb-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setActiveCat('recent');
              setManageMode(false);
            }}
            title="Recently used"
            aria-label="Recent emojis"
            className="flex items-center justify-center min-w-[34px] h-8 rounded-lg text-sm transition-colors shrink-0"
            style={{
              backgroundColor: activeCat === 'recent' ? theme.accentBg : 'transparent',
              color: activeCat === 'recent' ? theme.accentText : theme.keyHintText,
            }}
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveCat('saved');
              setManageMode(false);
            }}
            title="Saved from other apps"
            aria-label="Saved emojis from third-party apps"
            className="flex items-center gap-1 px-2 h-8 rounded-lg text-[11px] font-semibold transition-colors shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: activeCat === 'saved' ? theme.accentBg : subtleBg,
              color: activeCat === 'saved' ? theme.accentText : theme.keyText,
            }}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedEmojis.length})</span>
          </button>
          {EMOJI_CATEGORIES.map((cat) => {
            const isActive = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCat(cat.id);
                  setManageMode(false);
                }}
                title={cat.label}
                aria-label={cat.label}
                className="flex items-center justify-center min-w-[34px] h-8 rounded-lg text-base transition-colors shrink-0"
                style={{
                  backgroundColor: isActive ? theme.accentBg : 'transparent',
                }}
              >
                {cat.icon}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content: Import Form OR Saved Grid OR Built-in Emoji Grid */}
      <div className="flex-1 overflow-y-auto px-2 pb-1">
        {showImport ? (
          <div className="flex flex-col gap-2 py-1 px-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold font-bengali">
                অন্য অ্যাপ থেকে Emoji / Sticker সেভ করুন
              </span>
              <button
                type="button"
                onClick={handlePasteFromThirdParty}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0"
                style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Paste & Save
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={importInput}
                onChange={(e) => setImportInput(e.target.value)}
                placeholder="Paste emoji, kaomoji (づ｡◕‿‿◕｡)づ or symbol..."
                className="flex-1 px-3 py-2 rounded-lg text-xs outline-none min-w-0"
                style={{ backgroundColor: subtleBg, color: theme.keyText }}
              />
              <button
                type="button"
                onClick={() => handleSaveTextEmojis()}
                disabled={!importInput.trim()}
                className="px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap disabled:opacity-40"
                style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
              >
                Save
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={importLabel}
                onChange={(e) => setImportLabel(e.target.value)}
                placeholder="Label / keyword (optional)"
                className="flex-1 px-3 py-1.5 rounded-lg text-[11px] outline-none min-w-0"
                style={{ backgroundColor: subtleBg, color: theme.keyText }}
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={handleImagePick}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0"
                style={{ backgroundColor: subtleBg, color: theme.keyText }}
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Sticker Photo
              </button>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5">
              <span className="text-[10px] mr-1 shrink-0" style={{ color: theme.keyHintText }}>
                From:
              </span>
              {THIRD_PARTY_SOURCES.map((src) => {
                const active = importSource === src;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setImportSource(src)}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: active ? theme.accentBg : subtleBg,
                      color: active ? theme.accentText : theme.keyHintText,
                    }}
                  >
                    {src}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] opacity-75 leading-snug" style={{ color: theme.keyHintText }}>
              Tip: Copy multiple emojis like 🔥😍🥳 from WhatsApp/Instagram/Web — each saves as its own button.
            </p>
          </div>
        ) : isSavedTab ? (
          savedEmojis.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-full text-center px-4 gap-2"
              style={{ color: theme.keyHintText }}
            >
              <p className="text-xs font-medium font-bengali">
                এখনো কোনো থার্ড-পার্টি emoji সেভ করা হয়নি
              </p>
              <p className="text-[11px] opacity-80">
                Copy any emoji, kaomoji, or sticker from WhatsApp, Telegram, or web and tap Import.
              </p>
              <button
                type="button"
                onClick={() => setShowImport(true)}
                className="mt-1 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
              >
                <Plus className="w-3.5 h-3.5" />
                Save Third-Party Emoji
              </button>
            </div>
          ) : (
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px]" style={{ color: theme.keyHintText }}>
                  Tap to insert · Saved locally
                </span>
                <button
                  type="button"
                  onClick={() => setManageMode((m) => !m)}
                  className="text-[11px] font-semibold"
                  style={{ color: manageMode ? theme.suggestionHighlight : theme.keyHintText }}
                >
                  {manageMode ? 'Done' : 'Manage'}
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {savedEmojis.map((item) => {
                  const isWide = item.kind === 'emoji' && item.value.length > 4;
                  return (
                    <div
                      key={item.id}
                      className={`relative rounded-xl border transition-transform ${
                        isWide ? 'col-span-2' : ''
                      }`}
                      style={{
                        backgroundColor: subtleBg,
                        borderColor: theme.isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(0,0,0,0.08)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (manageMode) return;
                          if (item.kind === 'image') {
                            onSelectSavedSticker(item);
                          } else {
                            onSelectEmoji(item.value);
                          }
                        }}
                        className="kbd-key flex flex-col items-center justify-center w-full min-h-[54px] px-1.5 py-1.5 rounded-xl active:scale-95 transition-transform"
                        title={`${item.label} (${item.source})`}
                      >
                        {item.kind === 'image' ? (
                          <img
                            src={item.value}
                            alt={item.label}
                            className="w-9 h-9 object-contain rounded"
                          />
                        ) : (
                          <span
                            className={
                              isWide
                                ? 'text-xs font-medium leading-tight text-center break-all'
                                : 'text-2xl leading-none'
                            }
                          >
                            {item.value}
                          </span>
                        )}
                        <span
                          className="text-[9px] truncate w-full text-center mt-0.5 opacity-70"
                          style={{ color: theme.keyHintText }}
                        >
                          {item.kind === 'image' ? item.label : item.source}
                        </span>
                      </button>
                      {manageMode && (
                        <button
                          type="button"
                          onClick={() => onDeleteSavedEmoji(item.id)}
                          aria-label={`Remove ${item.label}`}
                          className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-5 h-5 rounded-full bg-red-600 text-white shadow"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : displayedEmojis.length === 0 ? (
          <div
            className="flex items-center justify-center h-full text-xs text-center px-4"
            style={{ color: theme.keyHintText }}
          >
            {activeCat === 'recent'
              ? 'No recent emojis yet. Tap any emoji from Smileys or Saved.'
              : 'No matching emojis found.'}
          </div>
        ) : (
          <div className="grid grid-cols-8 sm:grid-cols-9 gap-0.5">
            {displayedEmojis.map((char, idx) => (
              <button
                key={`${char}-${idx}`}
                type="button"
                onClick={() => onSelectEmoji(char)}
                className="kbd-key flex items-center justify-center h-10 rounded-lg text-2xl active:scale-90 transition-transform hover:bg-black/5 dark:hover:bg-white/10"
                aria-label={`Insert ${char}`}
              >
                {char}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Gboard-style bar */}
      <div
        className="flex items-center justify-between px-2 py-1.5 border-t"
        style={{ borderColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="px-4 h-9 rounded-lg text-xs font-semibold tracking-wide transition-opacity active:opacity-75 whitespace-nowrap"
          style={{ backgroundColor: theme.specialKeyBg, color: theme.specialKeyText }}
        >
          ABC
        </button>
        <span className="text-[11px] font-medium truncate px-2" style={{ color: theme.keyHintText }}>
          {showImport
            ? 'Save from 3rd-party app'
            : search
              ? `${displayedEmojis.length} results`
              : activeCat === 'recent'
                ? 'Recently used'
                : activeCat === 'saved'
                  ? `Saved emojis (${savedEmojis.length})`
                  : EMOJI_CATEGORIES.find((c) => c.id === activeCat)?.label}
        </span>
        <button
          type="button"
          onClick={onBackspace}
          aria-label="Backspace"
          className="flex items-center justify-center w-12 h-9 rounded-lg transition-opacity active:opacity-75"
          style={{ backgroundColor: theme.specialKeyBg, color: theme.specialKeyText }}
        >
          <Delete className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
