import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eraser,
  MessageSquare,
  FileText,
  BookmarkPlus,
  Share2,
} from 'lucide-react';
import { CompanionPanel } from './components/CompanionPanel';
import { DefaultSetupModal } from './components/DefaultSetupModal';
import { GboardKeyboard } from './components/GboardKeyboard';
import {
  ChatMessage,
  ClipboardItem,
  CompanionTab,
  ComposerMode,
  KeyboardSettings,
  KeyboardView,
  LanguageMode,
  NoteItem,
  SavedCustomEmoji,
} from './types';
import {
  getBengaliNativeSuggestions,
  getBengaliPhoneticSuggestions,
  getEnglishSuggestions,
  getPrimaryBengaliConversion,
} from './utils/bengaliPhonetic';
import { formatShortTime, generateId } from './utils/feedback';

const STORAGE_KEYS = {
  settings: 'bornoboard_settings_v1',
  notes: 'bornoboard_notes_v1',
  clipboard: 'bornoboard_clipboard_v1',
  draft: 'bornoboard_draft_v1',
  emojis: 'bornoboard_recent_emojis_v1',
  savedEmojis: 'bornoboard_saved_emojis_v1',
  messages: 'bornoboard_chat_v1',
};

const DEFAULT_SETTINGS: KeyboardSettings = {
  language: 'bn-phonetic',
  themeId: 'gboard-light',
  customWallpaper: null,
  heightScale: 1.0,
  showNumberRow: false,
  showKeyBorders: true,
  showKeyPopup: true,
  soundEnabled: false,
  hapticEnabled: true,
  oneHanded: 'off',
  autoCapitalize: true,
  doubleSpacePeriod: true,
  permanentDefaultSavedAt: null,
  isDefaultPinned: false,
  autoClipboardCapture: true,
};

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'welcome-note-1',
    title: 'দ্রুত শুভেচ্ছা বার্তা',
    content: 'আসসালামু আলাইকুম! কেমন আছেন? আজকে সময় পেলে কথা হবে 😊',
    pinned: true,
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: 'welcome-note-2',
    title: 'Phonetic typing quick guide',
    content: 'EN→বাং মোডে ami likle আমি, bangla likle বাংলা, kemon acho likle কেমন আছো হবে।',
    pinned: false,
    createdAt: Date.now() - 7200000,
    updatedAt: Date.now() - 7200000,
  },
];

const INITIAL_CLIPBOARD: ClipboardItem[] = [
  {
    id: 'welcome-clip-1',
    text: 'আমার বাংলা কীবোর্ড রেডি! 🇧🇩',
    source: 'manual',
    pinned: true,
    createdAt: Date.now() - 1800000,
  },
];

const INITIAL_SAVED_EMOJIS: SavedCustomEmoji[] = [
  {
    id: 'starter-kaomoji-1',
    kind: 'emoji',
    value: '(づ｡◕‿‿◕｡)づ',
    label: 'Warm hug',
    source: 'Web / App',
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'starter-kaomoji-2',
    kind: 'emoji',
    value: '¯\\_(ツ)_/¯',
    label: 'Shrug',
    source: 'WhatsApp',
    createdAt: Date.now() - 3500000,
  },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    text: 'Type in English like "ami bhalo achi" and tap Space — it turns into বাংলা automatically!',
    sender: 'other',
    time: 'Now',
  },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<KeyboardSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<KeyboardSettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    readStorage<NoteItem[]>(STORAGE_KEYS.notes, INITIAL_NOTES)
  );
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() =>
    readStorage<ClipboardItem[]>(STORAGE_KEYS.clipboard, INITIAL_CLIPBOARD)
  );
  const [text, setText] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.draft, '')
  );
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.emojis, ['😊', '❤️', '👍', '😂', '🙏', '🇧🇩', '🔥', '🎉'])
  );
  const [savedEmojis, setSavedEmojis] = useState<SavedCustomEmoji[]>(() =>
    readStorage<SavedCustomEmoji[]>(STORAGE_KEYS.savedEmojis, INITIAL_SAVED_EMOJIS)
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    readStorage<ChatMessage[]>(STORAGE_KEYS.messages, INITIAL_MESSAGES)
  );

  const [keyboardView, setKeyboardView] = useState<KeyboardView>('alpha');
  const [companionTab, setCompanionTab] = useState<CompanionTab>('notes');
  const [composerMode, setComposerMode] = useState<ComposerMode>('document');
  const [shiftState, setShiftState] = useState<'off' | 'once' | 'caps'>('off');
  const [phoneticBuffer, setPhoneticBuffer] = useState('');
  const [showDefaultModal, setShowDefaultModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastSpaceRef = useRef<number>(0);
  const lastShiftTapRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors (e.g. huge wallpaper)
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.clipboard, JSON.stringify(clipboardItems));
  }, [clipboardItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(text));
  }, [text]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.emojis, JSON.stringify(recentEmojis));
  }, [recentEmojis]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedEmojis, JSON.stringify(savedEmojis));
    } catch {
      // Ignore quota errors if many large stickers are saved
    }
  }, [savedEmojis]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const updateSettings = useCallback((patch: Partial<KeyboardSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const addClipboardEntry = useCallback(
    (rawText: string, source: ClipboardItem['source'] = 'composer') => {
      const clean = rawText.trim();
      if (!clean) return;
      setClipboardItems((prev) => {
        const existingIdx = prev.findIndex((i) => i.text === clean);
        if (existingIdx !== -1) {
          const updated = [...prev];
          const [match] = updated.splice(existingIdx, 1);
          return [{ ...match, createdAt: Date.now() }, ...updated];
        }
        return [
          {
            id: generateId(),
            text: clean,
            source,
            pinned: false,
            createdAt: Date.now(),
          },
          ...prev,
        ].slice(0, 120);
      });
    },
    []
  );

  const handleCopyText = useCallback(
    async (value: string, source: ClipboardItem['source'] = 'composer') => {
      const clean = value.trim();
      if (!clean) {
        showToast('Nothing to copy');
        return;
      }
      if (settings.autoClipboardCapture) {
        addClipboardEntry(clean, source);
      }
      try {
        await navigator.clipboard.writeText(value);
        showToast('Copied & saved to clipboard history');
      } catch {
        showToast('Saved to clipboard history');
      }
    },
    [addClipboardEntry, settings.autoClipboardCapture, showToast]
  );

  const handleReadSystemClipboard = useCallback(async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText || !clipText.trim()) {
        showToast('Clipboard is empty');
        return;
      }
      addClipboardEntry(clipText, 'system');
      showToast('Captured from clipboard');
    } catch {
      showToast('Copy text inside the app or allow clipboard access');
    }
  }, [addClipboardEntry, showToast]);

  const currentWord = useMemo(() => {
    if (settings.language === 'bn-phonetic') return phoneticBuffer;
    const parts = text.split(/[\s\n]+/);
    return parts[parts.length - 1] || '';
  }, [settings.language, phoneticBuffer, text]);

  const suggestions = useMemo(() => {
    if (settings.language === 'bn-phonetic') {
      return getBengaliPhoneticSuggestions(phoneticBuffer);
    }
    if (settings.language === 'bn-native') {
      return getBengaliNativeSuggestions(currentWord);
    }
    return getEnglishSuggestions(currentWord);
  }, [settings.language, phoneticBuffer, currentWord]);

  const commitPhoneticBuffer = useCallback(
    (append = '') => {
      if (!phoneticBuffer) {
        if (append) setText((prev) => prev + append);
        return;
      }
      const converted = getPrimaryBengaliConversion(phoneticBuffer);
      setText((prev) => prev + converted + append);
      setPhoneticBuffer('');
    },
    [phoneticBuffer]
  );

  const handleKeyInput = useCallback(
    (char: string) => {
      if (settings.language === 'bn-phonetic' && /^[a-zA-Z]$/.test(char)) {
        setPhoneticBuffer((prev) => prev + char);
        if (shiftState === 'once') setShiftState('off');
        return;
      }

      if (settings.language === 'bn-phonetic' && phoneticBuffer.length > 0) {
        const converted = getPrimaryBengaliConversion(phoneticBuffer);
        setText((prev) => prev + converted + char);
        setPhoneticBuffer('');
      } else {
        setText((prev) => {
          let nextChar = char;
          if (
            settings.language === 'en' &&
            settings.autoCapitalize &&
            shiftState === 'off' &&
            /^[a-z]$/.test(char) &&
            (prev.length === 0 || /[.!?]\s+$|\n$/.test(prev))
          ) {
            nextChar = char.toUpperCase();
          }
          return prev + nextChar;
        });
      }

      if (shiftState === 'once') setShiftState('off');
    },
    [settings.language, settings.autoCapitalize, shiftState, phoneticBuffer]
  );

  const handleBackspace = useCallback(() => {
    if (settings.language === 'bn-phonetic' && phoneticBuffer.length > 0) {
      setPhoneticBuffer((prev) => prev.slice(0, -1));
      return;
    }
    setText((prev) => {
      if (!prev) return '';
      // Handle multi-codepoint emoji deletion smoothly
      const arr = Array.from(prev);
      arr.pop();
      return arr.join('');
    });
  }, [settings.language, phoneticBuffer]);

  const handleSpace = useCallback(() => {
    const now = Date.now();
    if (
      settings.doubleSpacePeriod &&
      !phoneticBuffer &&
      now - lastSpaceRef.current < 320 &&
      text.endsWith(' ') &&
      text.trim().length > 0
    ) {
      const punc = settings.language === 'en' ? '. ' : '। ';
      setText((prev) => prev.slice(0, -1) + punc);
      lastSpaceRef.current = 0;
      return;
    }
    lastSpaceRef.current = now;

    if (settings.language === 'bn-phonetic' && phoneticBuffer.length > 0) {
      commitPhoneticBuffer(' ');
    } else {
      setText((prev) => prev + ' ');
    }
  }, [settings.doubleSpacePeriod, settings.language, phoneticBuffer, text, commitPhoneticBuffer]);

  const handleEnter = useCallback(() => {
    if (composerMode === 'chat') {
      let finalMsg = text;
      if (settings.language === 'bn-phonetic' && phoneticBuffer.length > 0) {
        finalMsg += getPrimaryBengaliConversion(phoneticBuffer);
        setPhoneticBuffer('');
      }
      const trimmed = finalMsg.trim();
      if (!trimmed) return;
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          text: trimmed,
          sender: 'me',
          time: formatShortTime(Date.now()),
        },
      ]);
      setText('');
      return;
    }

    if (settings.language === 'bn-phonetic' && phoneticBuffer.length > 0) {
      commitPhoneticBuffer('\n');
    } else {
      setText((prev) => prev + '\n');
    }
  }, [composerMode, text, settings.language, phoneticBuffer, commitPhoneticBuffer]);

  const handleSelectSuggestion = useCallback(
    (word: string) => {
      const cleanWord = word.replace(/^"|"$/g, '');
      if (settings.language === 'bn-phonetic') {
        setText((prev) => prev + cleanWord + ' ');
        setPhoneticBuffer('');
        return;
      }
      setText((prev) => {
        if (!prev || prev.endsWith(' ') || prev.endsWith('\n')) {
          return prev + cleanWord + ' ';
        }
        return prev.replace(/[^\s\n]+$/, cleanWord) + ' ';
      });
    },
    [settings.language]
  );

  const handleCycleLanguage = useCallback(() => {
    if (phoneticBuffer) {
      commitPhoneticBuffer('');
    }
    const order: LanguageMode[] = ['en', 'bn-phonetic', 'bn-native'];
    const next = order[(order.indexOf(settings.language) + 1) % order.length];
    updateSettings({ language: next });
    setShiftState('off');
    showToast(
      next === 'en'
        ? 'English keyboard'
        : next === 'bn-phonetic'
          ? 'English → বাংলা Phonetic'
          : 'বাংলা Native keyboard'
    );
  }, [phoneticBuffer, commitPhoneticBuffer, settings.language, updateSettings, showToast]);

  const handleShiftTap = useCallback(() => {
    const now = Date.now();
    if (now - lastShiftTapRef.current < 320) {
      setShiftState((s) => (s === 'caps' ? 'off' : 'caps'));
    } else {
      setShiftState((s) => (s === 'off' ? 'once' : 'off'));
    }
    lastShiftTapRef.current = now;
  }, []);

  const handleSelectEmoji = useCallback((emoji: string) => {
    if (phoneticBuffer) {
      setText((prev) => prev + getPrimaryBengaliConversion(phoneticBuffer) + emoji);
      setPhoneticBuffer('');
    } else {
      setText((prev) => prev + emoji);
    }
    setRecentEmojis((prev) => [emoji, ...prev.filter((e) => e !== emoji)].slice(0, 27));
  }, [phoneticBuffer]);

  const handleAddSavedEmojis = useCallback(
    (items: Omit<SavedCustomEmoji, 'id' | 'createdAt'>[]) => {
      if (items.length === 0) return;
      const now = Date.now();
      setSavedEmojis((prev) => {
        const existingValues = new Set(prev.map((p) => p.value));
        const fresh = items
          .filter((item) => item.kind === 'image' || !existingValues.has(item.value))
          .map((item, idx) => ({
            ...item,
            id: `${generateId()}-${idx}`,
            createdAt: now - idx,
          }));
        if (fresh.length === 0) {
          showToast('Already saved in your keyboard');
          return prev;
        }
        showToast(
          fresh.length === 1
            ? 'Emoji saved from third-party app'
            : `Saved ${fresh.length} emojis to keyboard`
        );
        return [...fresh, ...prev].slice(0, 120);
      });
    },
    [showToast]
  );

  const handleDeleteSavedEmoji = useCallback(
    (id: string) => {
      setSavedEmojis((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed saved emoji');
    },
    [showToast]
  );

  const handleSelectSavedSticker = useCallback(
    (item: SavedCustomEmoji) => {
      if (composerMode === 'chat') {
        setMessages((prev) => [
          ...prev,
          {
            id: generateId(),
            text: item.label,
            imageUrl: item.value,
            sender: 'me',
            time: formatShortTime(Date.now()),
          },
        ]);
        showToast('Sticker sent');
      } else {
        setText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}[${item.label}] `);
        showToast(`Inserted [${item.label}]`);
      }
    },
    [composerMode, showToast]
  );

  const handleInsertText = useCallback(
    (snippet: string) => {
      if (phoneticBuffer) {
        setText((prev) => prev + getPrimaryBengaliConversion(phoneticBuffer) + snippet);
        setPhoneticBuffer('');
      } else {
        setText((prev) => {
          const needsSpace = prev.length > 0 && !prev.endsWith(' ') && !prev.endsWith('\n');
          return prev + (needsSpace ? ' ' : '') + snippet;
        });
      }
      setKeyboardView('alpha');
      showToast('Inserted');
    },
    [phoneticBuffer, showToast]
  );

  const handleAddNote = useCallback(
    (title: string, content: string) => {
      const now = Date.now();
      setNotes((prev) => [
        {
          id: generateId(),
          title,
          content,
          pinned: false,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
      showToast('Note saved');
    },
    [showToast]
  );

  const handleUpdateNote = useCallback(
    (id: string, title: string, content: string) => {
      setNotes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, title, content, updatedAt: Date.now() } : n))
      );
      showToast('Note updated');
    },
    [showToast]
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Note deleted');
    },
    [showToast]
  );

  const handleToggleNotePin = useCallback((id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  }, []);

  const handleToggleClipboardPin = useCallback((id: string) => {
    setClipboardItems((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  }, []);

  const handleDeleteClipboard = useCallback((id: string) => {
    setClipboardItems((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleClearUnpinnedClipboard = useCallback(() => {
    setClipboardItems((prev) => prev.filter((c) => c.pinned));
    showToast('Cleared unpinned history');
  }, [showToast]);

  const handleSavePermanentDefault = useCallback(() => {
    updateSettings({
      isDefaultPinned: true,
      permanentDefaultSavedAt: Date.now(),
    });
    showToast('Default keyboard settings saved permanently');
  }, [updateSettings, showToast]);

  const handleSaveDraftAsNote = () => {
    const combined = (
      text + (phoneticBuffer ? getPrimaryBengaliConversion(phoneticBuffer) : '')
    ).trim();
    if (!combined) {
      showToast('Type something first');
      return;
    }
    handleAddNote(combined.slice(0, 32), combined);
    setCompanionTab('notes');
  };

  const handleShareText = async () => {
    const combined = (
      text + (phoneticBuffer ? getPrimaryBengaliConversion(phoneticBuffer) : '')
    ).trim();
    if (!combined) return;
    if (navigator.share) {
      try {
        await navigator.share({ text: combined });
      } catch {
        // User canceled share
      }
    } else {
      handleCopyText(combined, 'composer');
    }
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (settings.language === 'bn-phonetic') {
      if (e.key === ' ' && phoneticBuffer.length > 0) {
        e.preventDefault();
        handleSpace();
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey && (composerMode === 'chat' || phoneticBuffer.length > 0)) {
        e.preventDefault();
        handleEnter();
        return;
      }
      if (e.key === 'Backspace' && phoneticBuffer.length > 0) {
        e.preventDefault();
        setPhoneticBuffer((prev) => prev.slice(0, -1));
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setPhoneticBuffer((prev) => prev + e.key);
        return;
      }
    } else if (composerMode === 'chat' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnter();
    }
  };

  const handleNativeCopy = () => {
    const selection = window.getSelection()?.toString() || text;
    if (selection.trim() && settings.autoClipboardCapture) {
      addClipboardEntry(selection, 'composer');
    }
  };

  const displayDraft = phoneticBuffer
    ? `${text}${phoneticBuffer}`
    : text;

  const wordCount = useMemo(() => {
    const trimmed = (
      text + (phoneticBuffer ? getPrimaryBengaliConversion(phoneticBuffer) : '')
    ).trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [text, phoneticBuffer]);

  const charCount = displayDraft.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-slate-900">
      {/* Top Bar Contract (3 zones, single row, compact 52-56px height) */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 flex items-center justify-between gap-8 bg-white/95 backdrop-blur-md border-b border-slate-200 shrink-0">
        <a
          href="#top"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          BornoBoard
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setKeyboardView('alpha')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Keyboard
          </button>
          <button
            type="button"
            onClick={() => {
              setCompanionTab('notes');
              setKeyboardView('notepad');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Notepad
          </button>
          <button
            type="button"
            onClick={() => {
              setCompanionTab('clipboard');
              setKeyboardView('clipboard');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Clipboard
          </button>
          <button
            type="button"
            onClick={() => {
              setCompanionTab('themes');
              setKeyboardView('themes');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Themes
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setShowDefaultModal(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#1A73E8] rounded-lg hover:bg-[#1558B0] transition-colors whitespace-nowrap shrink-0"
        >
          Set Default
        </button>
      </header>

      {/* Main Responsive Layout: Full 1440px multi-column on desktop, thumb-zone anchored on mobile */}
      <main
        id="top"
        className="flex-1 w-full max-w-7xl mx-auto px-0 sm:px-4 lg:px-6 pt-2 sm:pt-5 pb-0 sm:pb-6 flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 items-stretch"
      >
        {/* Left Column: Composer Canvas + Interactive Gboard Keyboard */}
        <section className="flex-1 flex flex-col justify-between lg:col-span-7 gap-2.5 sm:gap-4 min-h-[calc(100vh-56px)] lg:min-h-[calc(100vh-100px)]">
          {/* Typing Composer Area */}
          <div className="flex-1 flex flex-col mx-2 sm:mx-0 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs min-h-[200px]">
            {/* Composer Toolbar */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-100">
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setComposerMode('document')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    composerMode === 'document'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Pad
                </button>
                <button
                  type="button"
                  onClick={() => setComposerMode('chat')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    composerMode === 'chat'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Chat
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      text + (phoneticBuffer ? getPrimaryBengaliConversion(phoneticBuffer) : ''),
                      'composer'
                    )
                  }
                  title="Copy & save to Clipboard History"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraftAsNote}
                  title="Save to Notepad"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Save Note</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareText}
                  title="Share text"
                  aria-label="Share text"
                  className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setText('');
                    setPhoneticBuffer('');
                  }}
                  title="Clear text"
                  aria-label="Clear text"
                  className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-slate-100"
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Chat history preview when in Chat mode */}
            {composerMode === 'chat' && (
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 bg-slate-50/70 max-h-[260px]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCopyText(msg.text, 'composer')}
                      className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-sm text-left font-bengali leading-relaxed ${
                        msg.sender === 'me'
                          ? 'bg-[#1A73E8] text-white rounded-br-sm'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {msg.imageUrl && (
                        <img
                          src={msg.imageUrl}
                          alt={msg.text}
                          className="w-20 h-20 object-contain rounded-lg mb-1 bg-white/90 p-1"
                        />
                      )}
                      <div>{msg.text}</div>
                      <div
                        className={`text-[10px] mt-1 font-mono-tabular ${
                          msg.sender === 'me' ? 'text-blue-100 text-right' : 'text-slate-400'
                        }`}
                      >
                        {msg.time}
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Active Text Input Area */}
            <div className={`relative flex flex-col ${composerMode === 'document' ? 'flex-1' : 'border-t border-slate-100'}`}>
              <textarea
                ref={textareaRef}
                value={displayDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  if (settings.language === 'bn-phonetic') {
                    setPhoneticBuffer('');
                    setText(val);
                  } else {
                    setText(val);
                  }
                }}
                onKeyDown={handleComposerKeyDown}
                onCopy={handleNativeCopy}
                inputMode="none"
                rows={composerMode === 'document' ? 5 : 2}
                placeholder={
                  settings.language === 'bn-phonetic'
                    ? 'ইংরেজিতে লিখুন যেমন: ami bangla likhte pari — Space চাপলেই বাংলা হয়ে যাবে...'
                    : settings.language === 'bn-native'
                      ? 'এখানে সরাসরি বাংলায় লিখুন...'
                      : 'Start typing in English or tap emojis below...'
                }
                className="w-full flex-1 px-4 py-3.5 bg-transparent text-base sm:text-lg leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none resize-none font-bengali"
              />

              {/* Subtle bottom metadata line (zero-pill unboxed typography) */}
              <div className="flex items-center justify-between px-4 py-2 text-xs text-slate-500 border-t border-slate-100">
                <div className="flex items-center gap-2 font-mono-tabular">
                  <span>{wordCount} words</span>
                  <span aria-hidden="true">·</span>
                  <span>{charCount} chars</span>
                </div>
                <span className="font-bengali truncate">
                  {settings.language === 'bn-phonetic'
                    ? phoneticBuffer
                      ? `${phoneticBuffer} → ${suggestions[1]}`
                      : 'EN → বাংলা Phonetic'
                    : settings.language === 'bn-native'
                      ? 'বাংলা কীবোর্ড'
                      : 'English QWERTY'}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Gboard Keyboard (anchored naturally at bottom thumb-zone on mobile) */}
          <div className="sticky bottom-0 z-20 sm:static sm:shadow-sm rounded-t-2xl sm:rounded-2xl overflow-hidden">
            <GboardKeyboard
              settings={settings}
              view={keyboardView}
              onChangeView={setKeyboardView}
              onUpdateSettings={updateSettings}
              suggestions={suggestions}
              phoneticBuffer={phoneticBuffer}
              composerMode={composerMode}
              recentEmojis={recentEmojis}
              savedEmojis={savedEmojis}
              clipboardItems={clipboardItems}
              notes={notes}
              onKeyInput={handleKeyInput}
              onBackspace={handleBackspace}
              onSpace={handleSpace}
              onEnter={handleEnter}
              onSelectSuggestion={handleSelectSuggestion}
              onCycleLanguage={handleCycleLanguage}
              onSelectEmoji={handleSelectEmoji}
              onSelectSavedSticker={handleSelectSavedSticker}
              onAddSavedEmojis={handleAddSavedEmojis}
              onDeleteSavedEmoji={handleDeleteSavedEmoji}
              onNotify={showToast}
              onInsertText={handleInsertText}
              onToggleClipboardPin={handleToggleClipboardPin}
              onDeleteClipboard={handleDeleteClipboard}
              onReadSystemClipboard={handleReadSystemClipboard}
              onClearTodayClipboard={handleClearUnpinnedClipboard}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
              onToggleNotePin={handleToggleNotePin}
              onSavePermanentDefault={handleSavePermanentDefault}
              onOpenDefaultGuide={() => setShowDefaultModal(true)}
              shiftState={shiftState}
              onShiftTap={handleShiftTap}
            />
          </div>
        </section>

        {/* Right Column: Full Desktop Companion Studio (Notes, Clipboard, Themes & Size, Default Setup) */}
        <aside className="hidden lg:flex lg:col-span-5 h-[calc(100vh-100px)] sticky top-[76px]">
          <CompanionPanel
            activeTab={companionTab}
            onChangeTab={setCompanionTab}
            settings={settings}
            onUpdateSettings={updateSettings}
            notes={notes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onToggleNotePin={handleToggleNotePin}
            clipboardItems={clipboardItems}
            onInsertText={handleInsertText}
            onCopyText={handleCopyText}
            onToggleClipboardPin={handleToggleClipboardPin}
            onDeleteClipboard={handleDeleteClipboard}
            onClearUnpinnedClipboard={handleClearUnpinnedClipboard}
            onReadSystemClipboard={handleReadSystemClipboard}
            onSavePermanentDefault={handleSavePermanentDefault}
          />
        </aside>
      </main>

      {/* Default Keyboard & PWA Install Setup Modal */}
      <DefaultSetupModal
        open={showDefaultModal}
        settings={settings}
        onSavePermanentDefault={handleSavePermanentDefault}
        onClose={() => setShowDefaultModal(false)}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium shadow-lg pointer-events-none whitespace-nowrap">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
