import React from 'react';
import { KeyboardSettings, KeyboardTheme } from '../types';

interface KeyboardSettingsPanelProps {
  theme: KeyboardTheme;
  settings: KeyboardSettings;
  heightPx: number;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onSavePermanentDefault: () => void;
  onOpenDefaultGuide: () => void;
  onClose: () => void;
}

export const KeyboardSettingsPanel: React.FC<KeyboardSettingsPanelProps> = ({
  theme,
  settings,
  heightPx,
  onUpdateSettings,
  onSavePermanentDefault,
  onOpenDefaultGuide,
  onClose,
}) => {
  const toggles: { key: keyof KeyboardSettings; label: string; desc: string }[] = [
    { key: 'showNumberRow', label: 'Number row', desc: 'Show 1–0 / ১–০ row on top' },
    { key: 'showKeyBorders', label: 'Key borders', desc: 'Outline individual keycaps' },
    { key: 'showKeyPopup', label: 'Popup on keypress', desc: 'Show enlarged letter bubble' },
    { key: 'soundEnabled', label: 'Sound on keypress', desc: 'Subtle tactile click tone' },
    { key: 'hapticEnabled', label: 'Vibrate on keypress', desc: 'Mobile haptic pulse' },
    { key: 'autoCapitalize', label: 'Auto-capitalization', desc: 'Capitalize sentence starts' },
    { key: 'doubleSpacePeriod', label: 'Double-space period', desc: 'Insert . or । on double space' },
    { key: 'autoClipboardCapture', label: 'Daily clipboard log', desc: 'Auto-save copied text today' },
  ];

  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  return (
    <div
      className="flex flex-col w-full select-none"
      style={{ height: `${heightPx}px`, color: theme.keyText }}
    >
      <div className="flex-1 overflow-y-auto px-2.5 pt-2 pb-1 space-y-2">
        {/* Prominent As Default Keyboard control */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl border"
          style={{
            backgroundColor: subtleBg,
            borderColor: settings.isDefaultPinned
              ? theme.accentBg
              : theme.isDark
                ? 'rgba(255,255,255,0.1)'
                : 'rgba(0,0,0,0.08)',
          }}
        >
          <div className="min-w-0 pr-2">
            <div className="text-xs font-semibold truncate">As Default Keyboard</div>
            <div className="text-[10px] truncate" style={{ color: theme.keyHintText }}>
              {settings.isDefaultPinned
                ? 'Pinned as permanent default profile'
                : 'Save current language, theme & size'}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onSavePermanentDefault}
              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap"
              style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
            >
              {settings.isDefaultPinned ? 'Default Saved ✓' : 'Set Default'}
            </button>
            <button
              type="button"
              onClick={onOpenDefaultGuide}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap"
              style={{ backgroundColor: theme.keyBg, color: theme.keyText }}
            >
              Phone Guide
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {toggles.map((item) => {
            const on = Boolean(settings[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  onUpdateSettings({ [item.key]: !on } as Partial<KeyboardSettings>)
                }
                className="flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors"
                style={{ backgroundColor: subtleBg }}
              >
                <div className="pr-2 min-w-0">
                  <div className="text-xs font-medium truncate">{item.label}</div>
                  <div className="text-[10px] truncate" style={{ color: theme.keyHintText }}>
                    {item.desc}
                  </div>
                </div>
                <span
                  className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors"
                  style={{
                    backgroundColor: on
                      ? theme.accentBg
                      : theme.isDark
                        ? '#4B5563'
                        : '#CBD5E1',
                  }}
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
          All settings auto-saved
        </span>
      </div>
    </div>
  );
};
