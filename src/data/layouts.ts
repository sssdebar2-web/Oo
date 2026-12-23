export const NUMBER_ROW_EN = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
export const NUMBER_ROW_BN = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০'];

export const EN_ALPHA_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export const EN_ROW1_HINTS: Record<string, string> = {
  q: '1', w: '2', e: '3', r: '4', t: '5', y: '6', u: '7', i: '8', o: '9', p: '0',
};

// Direct Bengali Probhat-inspired layout
export const BN_NATIVE_ROWS: string[][] = [
  ['ৌ', 'ৈ', 'া', 'ী', 'ূ', 'ব', 'হ', 'গ', 'দ', 'জ'],
  ['ো', 'ে', '্', 'ি', 'ু', 'প', 'র', 'ক', 'ত', 'চ'],
  ['ং', 'ম', 'ন', 'ভ', 'ল', 'স', 'য', 'ড'],
];

export const BN_NATIVE_SHIFT_ROWS: string[][] = [
  ['ঔ', 'ঐ', 'আ', 'ঈ', 'ঊ', 'ভ', 'ঙ', 'ঘ', 'ধ', 'ঝ'],
  ['ও', 'এ', 'অ', 'ই', 'উ', 'ফ', 'ড়', 'খ', 'থ', 'ছ'],
  ['ঃ', 'ণ', 'ঞ', 'ঁ', 'শ', 'ষ', 'য়', 'ঢ'],
];

// Symbols page 1
export const SYM1_ROWS_EN: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '৳', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

export const SYM1_ROWS_BN: string[][] = [
  ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০'],
  ['@', '#', '৳', '₹', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '।'],
];

// Symbols page 2
export const SYM2_ROWS: string[][] = [
  ['~', '`', '|', '•', '√', 'π', '÷', '×', '§', '△'],
  ['£', '¢', '€', '¥', '^', '°', '=', '{', '}', '\\'],
  ['%', '©', '®', '™', '✓', '[', ']'],
];

export const HEIGHT_PRESETS = [
  { id: 'xs', label: 'Extra Small', scale: 0.78 },
  { id: 'sm', label: 'Small', scale: 0.88 },
  { id: 'md', label: 'Normal', scale: 1.0 },
  { id: 'lg', label: 'Tall', scale: 1.14 },
  { id: 'xl', label: 'Extra Tall', scale: 1.28 },
];
