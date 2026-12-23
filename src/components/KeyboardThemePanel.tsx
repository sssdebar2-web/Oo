import React, { useRef } from 'react';
import { Check, ImagePlus, Trash2 } from 'lucide-react';
import { KEYBOARD_THEMES } from '../data/themes';
import { KeyboardSettings, KeyboardTheme } from '../types';

interface KeyboardThemePanelProps {
  theme: KeyboardTheme;
  settings: KeyboardSettings;
  heightPx: number;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onClose: () => void;
}

export const KeyboardThemePanel: React.FC<KeyboardThemePanelProps> = ({
  theme,
  settings,
  heightPx,
  onUpdateSettings,
  onClose,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ customWallpaper: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  return (
    <div
      className="flex flex-col w-full select-none"
      style={{ height: `${heightPx}px`, color: theme.keyText }}
    >
      <div className="flex items-center justify-between px-2.5 pt-2 pb-1.5">
        <span className="text-xs font-semibold">Themes</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ showKeyBorders: !settings.showKeyBorders })}
            className="px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap"
            style={{
              backgroundColor: settings.showKeyBorders ? theme.accentBg : subtleBg,
              color: settings.showKeyBorders ? theme.accentText : theme.keyText,
            }}
          >
            Borders: {settings.showKeyBorders ? 'On' : 'Off'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap"
            style={{ backgroundColor: subtleBg, color: theme.keyText }}
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Photo
          </button>
          {settings.customWallpaper && (
            <button
              type="button"
              onClick={() => onUpdateSettings({ customWallpaper: null })}
              aria-label="Remove custom photo background"
              className="p-1.5 rounded-lg"
              style={{ backgroundColor: subtleBg, color: theme.keyHintText }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-1.5">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {KEYBOARD_THEMES.map((t) => {
            const active = settings.themeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ themeId: t.id })}
                className="relative flex flex-col justify-between p-2 rounded-xl border-2 text-left transition-transform active:scale-95 h-[72px]"
                style={{
                  background: t.gradientBg || t.trayBg,
                  borderColor: active ? t.accentBg : 'transparent',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold truncate" style={{ color: t.keyText }}>
                    {t.name}
                  </span>
                  {active && (
                    <span
                      className="flex items-center justify-center w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: t.accentBg, color: t.accentText }}
                    >
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <span className="h-3.5 flex-1 rounded-sm" style={{ backgroundColor: t.keyBg }} />
                  <span className="h-3.5 flex-1 rounded-sm" style={{ backgroundColor: t.keyBg }} />
                  <span className="h-3.5 flex-1 rounded-sm" style={{ backgroundColor: t.keyBg }} />
                  <span className="h-3.5 w-5 rounded-sm" style={{ backgroundColor: t.accentBg }} />
                </div>
              </button>
            );
          })}
        </div>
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
          Done
        </button>
        <span className="text-[11px]" style={{ color: theme.keyHintText }}>
          {theme.name} · {theme.nameBn}
        </span>
      </div>
    </div>
  );
};
