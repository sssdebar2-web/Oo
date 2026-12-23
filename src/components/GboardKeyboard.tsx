import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  CornerDownLeft,
  Delete,
  Globe,
  Grid,
  MoveVertical,
  Palette,
  Settings,
  Smile,
  StickyNote,
  ArrowBigUp,
  ArrowBigUpDash,
  Send,
  Pin,
  BookmarkCheck,
} from 'lucide-react';
import {
  BN_NATIVE_ROWS,
  BN_NATIVE_SHIFT_ROWS,
  EN_ALPHA_ROWS,
  EN_ROW1_HINTS,
  NUMBER_ROW_BN,
  NUMBER_ROW_EN,
  SYM1_ROWS_BN,
  SYM1_ROWS_EN,
  SYM2_ROWS,
} from '../data/layouts';
import { getThemeById } from '../data/themes';
import {
  ClipboardItem,
  KeyboardSettings,
  KeyboardView,
  LanguageMode,
  NoteItem,
  SavedCustomEmoji,
} from '../types';
import { triggerKeyFeedback } from '../utils/feedback';
import { EmojiPanel } from './EmojiPanel';
import { KeyboardClipboardPanel } from './KeyboardClipboardPanel';
import { KeyboardNotepadPanel } from './KeyboardNotepadPanel';
import { KeyboardResizePanel } from './KeyboardResizePanel';
import { KeyboardSettingsPanel } from './KeyboardSettingsPanel';
import { KeyboardThemePanel } from './KeyboardThemePanel';

interface GboardKeyboardProps {
  settings: KeyboardSettings;
  view: KeyboardView;
  onChangeView: (view: KeyboardView) => void;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  suggestions: string[];
  phoneticBuffer: string;
  composerMode: 'document' | 'chat';
  recentEmojis: string[];
  savedEmojis: SavedCustomEmoji[];
  clipboardItems: ClipboardItem[];
  notes: NoteItem[];
  onKeyInput: (char: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onEnter: () => void;
  onSelectSuggestion: (word: string) => void;
  onCycleLanguage: () => void;
  onSelectEmoji: (emoji: string) => void;
  onSelectSavedSticker: (item: SavedCustomEmoji) => void;
  onAddSavedEmojis: (items: Omit<SavedCustomEmoji, 'id' | 'createdAt'>[]) => void;
  onDeleteSavedEmoji: (id: string) => void;
  onNotify: (msg: string) => void;
  onInsertText: (text: string) => void;
  onToggleClipboardPin: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
  onReadSystemClipboard: () => void;
  onClearTodayClipboard: () => void;
  onAddNote: (title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
  onToggleNotePin: (id: string) => void;
  onSavePermanentDefault: () => void;
  onOpenDefaultGuide: () => void;
  shiftState: 'off' | 'once' | 'caps';
  onShiftTap: () => void;
}

export const GboardKeyboard: React.FC<GboardKeyboardProps> = ({
  settings,
  view,
  onChangeView,
  onUpdateSettings,
  suggestions,
  phoneticBuffer,
  composerMode,
  recentEmojis,
  savedEmojis,
  clipboardItems,
  notes,
  onKeyInput,
  onBackspace,
  onSpace,
  onEnter,
  onSelectSuggestion,
  onCycleLanguage,
  onSelectEmoji,
  onSelectSavedSticker,
  onAddSavedEmojis,
  onDeleteSavedEmoji,
  onNotify,
  onInsertText,
  onToggleClipboardPin,
  onDeleteClipboard,
  onReadSystemClipboard,
  onClearTodayClipboard,
  onAddNote,
  onDeleteNote,
  onToggleNotePin,
  onSavePermanentDefault,
  onOpenDefaultGuide,
  shiftState,
  onShiftTap,
}) => {
  const theme = getThemeById(settings.themeId);
  const [pressedKey, setPressedKey] = useState<{ label: string; x: number; y: number } | null>(
    null
  );
  const [showAllTools, setShowAllTools] = useState(false);

  const backspaceTimerRef = useRef<number | null>(null);
  const backspaceIntervalRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ y: number; startScale: number } | null>(null);

  const isBengaliNative = settings.language === 'bn-native';
  const isPhonetic = settings.language === 'bn-phonetic';

  const baseKeyHeight = Math.round(44 * settings.heightScale);
  const numRowHeight = Math.round(34 * settings.heightScale);
  const rowGap = Math.max(5, Math.round(6 * settings.heightScale));
  const keyFontSize = Math.round(19 * Math.max(0.86, Math.min(1.2, settings.heightScale)));
  const panelHeightPx = Math.round(256 * Math.max(0.85, Math.min(1.3, settings.heightScale)));

  const startDragResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { y: e.clientY, startScale: settings.heightScale };
  };

  const moveDragResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const delta = dragStartRef.current.y - e.clientY;
    const next = Math.max(0.72, Math.min(1.36, dragStartRef.current.startScale + delta / 260));
    onUpdateSettings({ heightScale: Number(next.toFixed(2)) });
  };

  const endDragResize = () => {
    dragStartRef.current = null;
  };

  const clearBackspaceTimers = () => {
    if (backspaceTimerRef.current) {
      window.clearTimeout(backspaceTimerRef.current);
      backspaceTimerRef.current = null;
    }
    if (backspaceIntervalRef.current) {
      window.clearInterval(backspaceIntervalRef.current);
      backspaceIntervalRef.current = null;
    }
  };

  const handleBackspaceDown = (e: React.PointerEvent) => {
    e.preventDefault();
    triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
    onBackspace();
    clearBackspaceTimers();
    backspaceTimerRef.current = window.setTimeout(() => {
      backspaceIntervalRef.current = window.setInterval(() => {
        onBackspace();
      }, 65);
    }, 360);
  };

  const handleKeyPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    label: string,
    emitValue: string
  ) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, false);
    if (settings.showKeyPopup) {
      setPressedKey({
        label,
        x: rect.left + rect.width / 2,
        y: rect.top,
      });
    }
    onKeyInput(emitValue);
  };

  const handleKeyPointerUp = () => {
    setPressedKey(null);
  };

  const langLabel: Record<LanguageMode, string> = {
    en: 'English',
    'bn-phonetic': 'EN → বাংলা',
    'bn-native': 'বাংলা',
  };

  const keyStyle = (isSpecial = false, isAccent = false): React.CSSProperties => ({
    backgroundColor: isAccent
      ? theme.accentBg
      : isSpecial
        ? theme.specialKeyBg
        : settings.customWallpaper
          ? theme.isDark
            ? 'rgba(28,30,36,0.82)'
            : 'rgba(255,255,255,0.88)'
          : theme.keyBg,
    color: isAccent ? theme.accentText : isSpecial ? theme.specialKeyText : theme.keyText,
    border: settings.showKeyBorders ? `1px solid ${theme.borderColor}` : '1px solid transparent',
    boxShadow: theme.keyShadow,
  });

  const activeRows =
    view === 'sym1'
      ? settings.language === 'en'
        ? SYM1_ROWS_EN
        : SYM1_ROWS_BN
      : view === 'sym2'
        ? SYM2_ROWS
        : isBengaliNative
          ? shiftState !== 'off'
            ? BN_NATIVE_SHIFT_ROWS
            : BN_NATIVE_ROWS
          : EN_ALPHA_ROWS;

  const isAlphaView = view === 'alpha';
  const isSymView = view === 'sym1' || view === 'sym2';
  const showSuggestionMode = isAlphaView && (phoneticBuffer.length > 0 || !showAllTools);

  const toggleView = (target: KeyboardView) => {
    triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
    onChangeView(view === target ? 'alpha' : target);
  };

  const setLanguageDirect = (mode: LanguageMode) => {
    triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
    onUpdateSettings({ language: mode });
    if (view !== 'alpha') onChangeView('alpha');
  };

  const containerBgStyle: React.CSSProperties = settings.customWallpaper
    ? {
        backgroundImage: `linear-gradient(${
          theme.isDark ? 'rgba(10,12,16,0.68), rgba(10,12,16,0.78)' : 'rgba(241,243,244,0.68), rgba(241,243,244,0.78)'
        }), url(${settings.customWallpaper})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : {
        background: theme.gradientBg || theme.trayBg,
      };

  const keyboardInner = (
    <div className="w-full flex flex-col">
      {/* Top utility drag-to-resize handle */}
      <div
        onPointerDown={startDragResize}
        onPointerMove={moveDragResize}
        onPointerUp={endDragResize}
        onPointerCancel={endDragResize}
        className="flex items-center justify-center h-3.5 cursor-ns-resize touch-none"
        title="Drag up or down to resize keyboard"
      >
        <div
          className="w-9 h-1 rounded-full opacity-40"
          style={{ backgroundColor: theme.keyHintText }}
        />
      </div>

      {/* Gboard Toolbar / Suggestion Strip */}
      <div
        className="flex items-center gap-1 px-1.5 h-10 shrink-0"
        style={{ backgroundColor: settings.customWallpaper ? 'transparent' : theme.toolbarBg }}
      >
        {/* Left grid / collapse button */}
        <button
          type="button"
          onClick={() => {
            if (view !== 'alpha') {
              onChangeView('alpha');
            } else {
              setShowAllTools((v) => !v);
            }
          }}
          aria-label={view !== 'alpha' ? 'Back to keys' : 'Toggle keyboard tools'}
          className="flex items-center justify-center w-9 h-8 rounded-full shrink-0 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          style={{ color: theme.suggestionText }}
        >
          {view !== 'alpha' ? (
            <ArrowLeft className="w-4 h-4" />
          ) : (
            <Grid className="w-4 h-4" />
          )}
        </button>

        {/* Quick tools OR Gboard Suggestion Strip */}
        {showAllTools && phoneticBuffer.length === 0 ? (
          <div className="flex items-center flex-1 justify-around gap-0.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => toggleView('emoji')}
              title="Emoji"
              aria-label="Emoji picker"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: view === 'emoji' ? theme.accentBg : 'transparent',
                color: view === 'emoji' ? theme.accentText : theme.suggestionText,
              }}
            >
              <Smile className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => toggleView('clipboard')}
              title="Clipboard History"
              aria-label="Clipboard history"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: view === 'clipboard' ? theme.accentBg : 'transparent',
                color: view === 'clipboard' ? theme.accentText : theme.suggestionText,
              }}
            >
              <ClipboardList className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => toggleView('notepad')}
              title="Notepad"
              aria-label="Keyboard notepad"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: view === 'notepad' ? theme.accentBg : 'transparent',
                color: view === 'notepad' ? theme.accentText : theme.suggestionText,
              }}
            >
              <StickyNote className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => toggleView('themes')}
              title="Themes"
              aria-label="Keyboard themes"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: view === 'themes' ? theme.accentBg : 'transparent',
                color: view === 'themes' ? theme.accentText : theme.suggestionText,
              }}
            >
              <Palette className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => toggleView('resize')}
              title="Resize Keyboard"
              aria-label="Resize keyboard"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: view === 'resize' ? theme.accentBg : 'transparent',
                color: view === 'resize' ? theme.accentText : theme.suggestionText,
              }}
            >
              <MoveVertical className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => {
                triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                onOpenDefaultGuide();
              }}
              title="Set as Default Keyboard"
              aria-label="Set as default keyboard"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: settings.isDefaultPinned ? theme.accentBg : 'transparent',
                color: settings.isDefaultPinned ? theme.accentText : theme.suggestionText,
              }}
            >
              {settings.isDefaultPinned ? (
                <BookmarkCheck className="w-[18px] h-[18px]" />
              ) : (
                <Pin className="w-[18px] h-[18px]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleView('settings')}
              title="Settings"
              aria-label="Keyboard settings"
              className="flex items-center justify-center w-9 h-8 rounded-lg shrink-0"
              style={{
                backgroundColor: view === 'settings' ? theme.accentBg : 'transparent',
                color: view === 'settings' ? theme.accentText : theme.suggestionText,
              }}
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
          </div>
        ) : showSuggestionMode ? (
          <div className="flex items-center flex-1 min-w-0">
            {suggestions.map((word, idx) => (
              <React.Fragment key={`${word}-${idx}`}>
                {idx > 0 && (
                  <span
                    className="h-4 w-px shrink-0 opacity-20"
                    style={{ backgroundColor: theme.keyHintText }}
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, false);
                    onSelectSuggestion(word);
                  }}
                  className={`flex-1 min-w-0 px-2 h-8 text-center text-[13px] truncate rounded-md hover:bg-black/5 dark:hover:bg-white/10 font-bengali ${
                    idx === 1 ? 'font-semibold' : 'font-normal opacity-85'
                  }`}
                  style={{
                    color: idx === 1 ? theme.suggestionHighlight : theme.suggestionText,
                  }}
                >
                  {word}
                </button>
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="flex items-center flex-1 gap-1 overflow-x-auto no-scrollbar px-1">
            <button
              type="button"
              onClick={() => toggleView('clipboard')}
              className="px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap"
              style={{
                backgroundColor: view === 'clipboard' ? theme.accentBg : 'transparent',
                color: view === 'clipboard' ? theme.accentText : theme.suggestionText,
              }}
            >
              Clipboard
            </button>
            <button
              type="button"
              onClick={() => toggleView('notepad')}
              className="px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap"
              style={{
                backgroundColor: view === 'notepad' ? theme.accentBg : 'transparent',
                color: view === 'notepad' ? theme.accentText : theme.suggestionText,
              }}
            >
              Notes
            </button>
            <button
              type="button"
              onClick={() => toggleView('themes')}
              className="px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap"
              style={{
                backgroundColor: view === 'themes' ? theme.accentBg : 'transparent',
                color: view === 'themes' ? theme.accentText : theme.suggestionText,
              }}
            >
              Theme
            </button>
            <button
              type="button"
              onClick={() => toggleView('resize')}
              className="px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap"
              style={{
                backgroundColor: view === 'resize' ? theme.accentBg : 'transparent',
                color: view === 'resize' ? theme.accentText : theme.suggestionText,
              }}
            >
              Size
            </button>
          </div>
        )}

        {/* Right compact quick action icons always reachable on Gboard bar */}
        <div className="flex items-center gap-0.5 shrink-0">
          {!showAllTools && (
            <>
              <button
                type="button"
                onClick={() => toggleView('clipboard')}
                title="Clipboard History"
                aria-label="Clipboard history"
                className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                style={{
                  color: view === 'clipboard' ? theme.suggestionHighlight : theme.suggestionText,
                }}
              >
                <ClipboardList className="w-[17px] h-[17px]" />
              </button>
              <button
                type="button"
                onClick={() => toggleView('notepad')}
                title="Notepad"
                aria-label="Keyboard notepad"
                className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                style={{
                  color: view === 'notepad' ? theme.suggestionHighlight : theme.suggestionText,
                }}
              >
                <StickyNote className="w-[17px] h-[17px]" />
              </button>
              <button
                type="button"
                onClick={() => toggleView('themes')}
                title="Themes"
                aria-label="Themes"
                className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                style={{
                  color: view === 'themes' ? theme.suggestionHighlight : theme.suggestionText,
                }}
              >
                <Palette className="w-[17px] h-[17px]" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onCycleLanguage}
            className="px-2 h-7 rounded-md text-[11px] font-semibold whitespace-nowrap transition-opacity active:opacity-75 font-bengali"
            style={{
              backgroundColor: isPhonetic || isBengaliNative ? theme.accentBg : theme.specialKeyBg,
              color: isPhonetic || isBengaliNative ? theme.accentText : theme.specialKeyText,
            }}
            title="Tap to switch EN / EN→বাংলা / বাংলা"
          >
            {settings.language === 'en' ? 'EN' : settings.language === 'bn-phonetic' ? 'EN→বাং' : 'বাংলা'}
          </button>
        </div>
      </div>

      {/* Quick inline language strip inside phonetic typing */}
      {isPhonetic && phoneticBuffer.length > 0 && isAlphaView && (
        <div
          className="flex items-center justify-between px-3 py-1 text-[11px] border-b"
          style={{
            backgroundColor: theme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(26,115,232,0.06)',
            borderColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            color: theme.suggestionText,
          }}
        >
          <span>
            Typing: <strong className="font-mono-tabular">{phoneticBuffer}</strong>
          </span>
          <span className="font-bengali" style={{ color: theme.suggestionHighlight }}>
            Space চাপলে: <strong>{suggestions[1]}</strong>
          </span>
        </div>
      )}

      {/* Main keyboard body / active drawer */}
      {view === 'emoji' ? (
        <EmojiPanel
          theme={theme}
          recentEmojis={recentEmojis}
          savedEmojis={savedEmojis}
          heightPx={panelHeightPx}
          onSelectEmoji={onSelectEmoji}
          onSelectSavedSticker={onSelectSavedSticker}
          onAddSavedEmojis={onAddSavedEmojis}
          onDeleteSavedEmoji={onDeleteSavedEmoji}
          onNotify={onNotify}
          onBackspace={onBackspace}
          onClose={() => onChangeView('alpha')}
        />
      ) : view === 'clipboard' ? (
        <KeyboardClipboardPanel
          theme={theme}
          items={clipboardItems}
          heightPx={panelHeightPx}
          onInsert={onInsertText}
          onTogglePin={onToggleClipboardPin}
          onDelete={onDeleteClipboard}
          onReadSystemClipboard={onReadSystemClipboard}
          onClearToday={onClearTodayClipboard}
          onClose={() => onChangeView('alpha')}
        />
      ) : view === 'notepad' ? (
        <KeyboardNotepadPanel
          theme={theme}
          notes={notes}
          heightPx={panelHeightPx}
          onInsertNote={onInsertText}
          onAddNote={onAddNote}
          onDeleteNote={onDeleteNote}
          onTogglePin={onToggleNotePin}
          onClose={() => onChangeView('alpha')}
        />
      ) : view === 'themes' ? (
        <KeyboardThemePanel
          theme={theme}
          settings={settings}
          heightPx={panelHeightPx}
          onUpdateSettings={onUpdateSettings}
          onClose={() => onChangeView('alpha')}
        />
      ) : view === 'resize' ? (
        <KeyboardResizePanel
          theme={theme}
          settings={settings}
          heightPx={panelHeightPx}
          onUpdateSettings={onUpdateSettings}
          onClose={() => onChangeView('alpha')}
        />
      ) : view === 'settings' ? (
        <KeyboardSettingsPanel
          theme={theme}
          settings={settings}
          heightPx={panelHeightPx}
          onUpdateSettings={onUpdateSettings}
          onSavePermanentDefault={onSavePermanentDefault}
          onOpenDefaultGuide={onOpenDefaultGuide}
          onClose={() => onChangeView('alpha')}
        />
      ) : (
        <div
          className="flex flex-col px-1.5 pt-1.5 pb-2"
          style={{ gap: `${rowGap}px` }}
        >
          {/* Optional Number Row */}
          {settings.showNumberRow && isAlphaView && (
            <div className="flex w-full" style={{ gap: '5px' }}>
              {(isBengaliNative ? NUMBER_ROW_BN : NUMBER_ROW_EN).map((num) => (
                <button
                  key={num}
                  type="button"
                  onPointerDown={(e) => handleKeyPointerDown(e, num, num)}
                  onPointerUp={handleKeyPointerUp}
                  onPointerLeave={handleKeyPointerUp}
                  onPointerCancel={handleKeyPointerUp}
                  className="kbd-key flex-1 flex items-center justify-center rounded-md font-medium transition-transform active:scale-95 font-bengali"
                  style={{
                    ...keyStyle(false),
                    height: `${numRowHeight}px`,
                    fontSize: `${Math.max(14, keyFontSize - 3)}px`,
                  }}
                >
                  {num}
                </button>
              ))}
            </div>
          )}

          {/* Row 1 */}
          <div className="flex w-full" style={{ gap: '5px' }}>
            {activeRows[0].map((rawKey) => {
              const label =
                !isBengaliNative && !isSymView && shiftState !== 'off'
                  ? rawKey.toUpperCase()
                  : rawKey;
              const hint = !settings.showNumberRow && isAlphaView && !isBengaliNative ? EN_ROW1_HINTS[rawKey] : undefined;
              return (
                <button
                  key={rawKey}
                  type="button"
                  onPointerDown={(e) => handleKeyPointerDown(e, label, label)}
                  onPointerUp={handleKeyPointerUp}
                  onPointerLeave={handleKeyPointerUp}
                  onPointerCancel={handleKeyPointerUp}
                  className="kbd-key relative flex-1 flex items-center justify-center rounded-lg font-normal transition-transform active:scale-95 font-bengali"
                  style={{
                    ...keyStyle(false),
                    height: `${baseKeyHeight}px`,
                    fontSize: `${keyFontSize}px`,
                  }}
                >
                  {hint && (
                    <span
                      className="absolute top-0.5 right-1 text-[9px] leading-none font-mono-tabular"
                      style={{ color: theme.keyHintText }}
                    >
                      {hint}
                    </span>
                  )}
                  {label}
                </button>
              );
            })}
          </div>

          {/* Row 2 */}
          <div
            className="flex w-full"
            style={{
              gap: '5px',
              paddingLeft: !isBengaliNative && isAlphaView ? '4.5%' : '0',
              paddingRight: !isBengaliNative && isAlphaView ? '4.5%' : '0',
            }}
          >
            {activeRows[1].map((rawKey) => {
              const label =
                !isBengaliNative && !isSymView && shiftState !== 'off'
                  ? rawKey.toUpperCase()
                  : rawKey;
              return (
                <button
                  key={rawKey}
                  type="button"
                  onPointerDown={(e) => handleKeyPointerDown(e, label, label)}
                  onPointerUp={handleKeyPointerUp}
                  onPointerLeave={handleKeyPointerUp}
                  onPointerCancel={handleKeyPointerUp}
                  className="kbd-key flex-1 flex items-center justify-center rounded-lg font-normal transition-transform active:scale-95 font-bengali"
                  style={{
                    ...keyStyle(false),
                    height: `${baseKeyHeight}px`,
                    fontSize: `${keyFontSize}px`,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Row 3 with Shift / Symbols switch and Backspace */}
          <div className="flex w-full" style={{ gap: '5px' }}>
            {isSymView ? (
              <button
                type="button"
                onClick={() => {
                  triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                  onChangeView(view === 'sym1' ? 'sym2' : 'sym1');
                }}
                className="kbd-key flex items-center justify-center rounded-lg text-xs font-semibold shrink-0 transition-transform active:scale-95"
                style={{
                  ...keyStyle(true),
                  width: '13.5%',
                  height: `${baseKeyHeight}px`,
                }}
              >
                {view === 'sym1' ? '=\\<' : '?123'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                  onShiftTap();
                }}
                aria-label="Shift"
                className="kbd-key flex items-center justify-center rounded-lg shrink-0 transition-transform active:scale-95"
                style={{
                  ...keyStyle(shiftState === 'off', shiftState !== 'off'),
                  width: '13.5%',
                  height: `${baseKeyHeight}px`,
                }}
              >
                {shiftState === 'caps' ? (
                  <ArrowBigUpDash className="w-5 h-5" fill="currentColor" />
                ) : (
                  <ArrowBigUp
                    className="w-5 h-5"
                    fill={shiftState === 'once' ? 'currentColor' : 'none'}
                  />
                )}
              </button>
            )}

            <div className="flex flex-1" style={{ gap: '5px' }}>
              {activeRows[2].map((rawKey) => {
                const label =
                  !isBengaliNative && !isSymView && shiftState !== 'off'
                    ? rawKey.toUpperCase()
                    : rawKey;
                return (
                  <button
                    key={rawKey}
                    type="button"
                    onPointerDown={(e) => handleKeyPointerDown(e, label, label)}
                    onPointerUp={handleKeyPointerUp}
                    onPointerLeave={handleKeyPointerUp}
                    onPointerCancel={handleKeyPointerUp}
                    className="kbd-key flex-1 flex items-center justify-center rounded-lg font-normal transition-transform active:scale-95 font-bengali"
                    style={{
                      ...keyStyle(false),
                      height: `${baseKeyHeight}px`,
                      fontSize: `${keyFontSize}px`,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onPointerDown={handleBackspaceDown}
              onPointerUp={clearBackspaceTimers}
              onPointerLeave={clearBackspaceTimers}
              onPointerCancel={clearBackspaceTimers}
              aria-label="Backspace"
              className="kbd-key flex items-center justify-center rounded-lg shrink-0 transition-transform active:scale-95"
              style={{
                ...keyStyle(true),
                width: '13.5%',
                height: `${baseKeyHeight}px`,
              }}
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {/* Row 4: Gboard Bottom Row */}
          <div className="flex w-full" style={{ gap: '5px' }}>
            <button
              type="button"
              onClick={() => {
                triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                onChangeView(isSymView ? 'alpha' : 'sym1');
              }}
              className="kbd-key flex items-center justify-center rounded-full text-xs font-semibold shrink-0 transition-transform active:scale-95"
              style={{
                ...keyStyle(true),
                width: '14%',
                height: `${baseKeyHeight}px`,
              }}
            >
              {isSymView ? (isBengaliNative ? 'কখগ' : 'ABC') : settings.language === 'en' ? '?123' : '?১২৩'}
            </button>

            <button
              type="button"
              onPointerDown={(e) => handleKeyPointerDown(e, ',', ',')}
              onPointerUp={handleKeyPointerUp}
              onPointerLeave={handleKeyPointerUp}
              onPointerCancel={handleKeyPointerUp}
              className="kbd-key flex items-center justify-center rounded-lg text-base font-medium shrink-0 transition-transform active:scale-95"
              style={{
                ...keyStyle(true),
                width: '9%',
                height: `${baseKeyHeight}px`,
              }}
            >
              ,
            </button>

            <button
              type="button"
              onClick={() => {
                triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                onChangeView('emoji');
              }}
              aria-label="Open emojis"
              className="kbd-key flex items-center justify-center rounded-lg shrink-0 transition-transform active:scale-95"
              style={{
                ...keyStyle(true),
                width: '9.5%',
                height: `${baseKeyHeight}px`,
              }}
            >
              <Smile className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={onCycleLanguage}
              aria-label="Switch language"
              className="kbd-key flex items-center justify-center rounded-lg shrink-0 transition-transform active:scale-95"
              style={{
                ...keyStyle(true),
                width: '9%',
                height: `${baseKeyHeight}px`,
              }}
            >
              <Globe className="w-[17px] h-[17px]" />
            </button>

            {/* Spacebar showing active language mode */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, false);
                onSpace();
              }}
              className="kbd-key flex-1 flex items-center justify-center rounded-lg text-xs font-medium tracking-wide transition-transform active:scale-[0.98] font-bengali truncate px-2"
              style={{
                ...keyStyle(false),
                height: `${baseKeyHeight}px`,
                color: theme.keyHintText,
              }}
            >
              {langLabel[settings.language]}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                const punc = isBengaliNative || isPhonetic ? '।' : '.';
                handleKeyPointerDown(e, punc, punc);
              }}
              onPointerUp={handleKeyPointerUp}
              onPointerLeave={handleKeyPointerUp}
              onPointerCancel={handleKeyPointerUp}
              className="kbd-key flex items-center justify-center rounded-lg text-lg font-medium shrink-0 transition-transform active:scale-95 font-bengali"
              style={{
                ...keyStyle(true),
                width: '9%',
                height: `${baseKeyHeight}px`,
              }}
            >
              {isBengaliNative || isPhonetic ? '।' : '.'}
            </button>

            {/* Tinted Gboard circular/pill Enter/Send key */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                onEnter();
              }}
              aria-label={composerMode === 'chat' ? 'Send message' : 'New line'}
              className="kbd-key flex items-center justify-center rounded-full shrink-0 transition-transform active:scale-95"
              style={{
                ...keyStyle(false, true),
                width: '14%',
                height: `${baseKeyHeight}px`,
              }}
            >
              {composerMode === 'chat' ? (
                <Send className="w-[18px] h-[18px]" />
              ) : (
                <CornerDownLeft className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Subtle quick mode selector bar below keys for instant one-tap switching */}
      {isAlphaView && (
        <div
          className="flex items-center justify-between px-3 pb-2 pt-0.5 text-[11px]"
          style={{ color: theme.keyHintText }}
        >
          <div className="flex items-center gap-3">
            {(['en', 'bn-phonetic', 'bn-native'] as LanguageMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLanguageDirect(mode)}
                className={`font-bengali transition-opacity ${
                  settings.language === mode ? 'font-semibold opacity-100 underline underline-offset-4' : 'opacity-65 hover:opacity-100'
                }`}
                style={{
                  color: settings.language === mode ? theme.suggestionHighlight : theme.keyHintText,
                }}
              >
                {mode === 'en' ? 'English' : mode === 'bn-phonetic' ? 'EN→বাংলা' : 'বাংলা'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerKeyFeedback(settings.soundEnabled, settings.hapticEnabled, true);
                onOpenDefaultGuide();
              }}
              className="flex items-center gap-1 font-medium transition-opacity whitespace-nowrap"
              style={{
                color: settings.isDefaultPinned ? theme.suggestionHighlight : theme.keyText,
              }}
              title="Set BornoBoard as default keyboard"
            >
              {settings.isDefaultPinned ? (
                <BookmarkCheck className="w-3.5 h-3.5" />
              ) : (
                <Pin className="w-3.5 h-3.5" />
              )}
              <span>{settings.isDefaultPinned ? 'Default' : 'As Default'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleView('resize')}
              className="opacity-70 hover:opacity-100 whitespace-nowrap font-mono-tabular"
            >
              {Math.round(settings.heightScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => toggleView('settings')}
              aria-label="Open keyboard settings"
              className="opacity-70 hover:opacity-100"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="relative w-full overflow-hidden rounded-t-2xl sm:rounded-2xl transition-colors duration-200 select-none"
      style={containerBgStyle}
    >
      {/* Keypress Magnification Popup Bubble (Authentic Gboard Feel) */}
      {pressedKey && (
        <div
          className="fixed z-50 pointer-events-none flex items-center justify-center rounded-xl shadow-xl font-bengali font-medium"
          style={{
            left: `${pressedKey.x}px`,
            top: `${pressedKey.y - 54}px`,
            transform: 'translateX(-50%)',
            minWidth: '48px',
            height: '52px',
            padding: '0 10px',
            fontSize: '28px',
            backgroundColor: theme.popupBg,
            color: theme.popupText,
            border: `1px solid ${theme.borderColor}`,
          }}
        >
          {pressedKey.label}
        </div>
      )}

      {/* One-Handed Mode Wrapper */}
      {settings.oneHanded === 'off' ? (
        keyboardInner
      ) : (
        <div className="flex w-full">
          {settings.oneHanded === 'right' && (
            <button
              type="button"
              onClick={() => onUpdateSettings({ oneHanded: 'off' })}
              aria-label="Expand keyboard to full width"
              className="flex flex-col items-center justify-center w-12 shrink-0 opacity-75 hover:opacity-100 gap-2"
              style={{ color: theme.keyText }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="flex-1 min-w-0">{keyboardInner}</div>
          {settings.oneHanded === 'left' && (
            <button
              type="button"
              onClick={() => onUpdateSettings({ oneHanded: 'off' })}
              aria-label="Expand keyboard to full width"
              className="flex flex-col items-center justify-center w-12 shrink-0 opacity-75 hover:opacity-100 gap-2"
              style={{ color: theme.keyText }}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
