export type LanguageMode = 'en' | 'bn-phonetic' | 'bn-native';

export type KeyboardView =
  | 'alpha'
  | 'sym1'
  | 'sym2'
  | 'emoji'
  | 'clipboard'
  | 'notepad'
  | 'themes'
  | 'resize'
  | 'settings';

export type OneHandedMode = 'off' | 'left' | 'right';

export type CompanionTab = 'notes' | 'clipboard' | 'themes' | 'default';

export type ComposerMode = 'document' | 'chat';

export interface KeyboardSettings {
  language: LanguageMode;
  themeId: string;
  customWallpaper: string | null;
  heightScale: number; // 0.72 to 1.38
  showNumberRow: boolean;
  showKeyBorders: boolean;
  showKeyPopup: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  oneHanded: OneHandedMode;
  autoCapitalize: boolean;
  doubleSpacePeriod: boolean;
  permanentDefaultSavedAt: number | null;
  isDefaultPinned: boolean;
  autoClipboardCapture: boolean;
}

export interface KeyboardTheme {
  id: string;
  name: string;
  nameBn: string;
  category: 'light' | 'dark' | 'color';
  isDark: boolean;
  trayBg: string;
  toolbarBg: string;
  keyBg: string;
  keyBgPressed: string;
  keyText: string;
  keyHintText: string;
  specialKeyBg: string;
  specialKeyText: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
  keyShadow: string;
  suggestionText: string;
  suggestionHighlight: string;
  popupBg: string;
  popupText: string;
  gradientBg?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ClipboardItem {
  id: string;
  text: string;
  source: 'composer' | 'note' | 'manual' | 'system' | 'shortcut';
  pinned: boolean;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  text: string;
  imageUrl?: string;
  sender: 'me' | 'other';
  time: string;
}

export interface EmojiEntry {
  char: string;
  keywords: string;
}

export interface EmojiCategory {
  id: string;
  label: string;
  icon: string;
  emojis: EmojiEntry[];
}

export interface SavedCustomEmoji {
  id: string;
  kind: 'emoji' | 'image';
  value: string; // emoji / symbol / kaomoji string OR resized data URL for sticker image
  label: string;
  source: string; // e.g., WhatsApp, Telegram, Web, Gallery
  createdAt: number;
}

