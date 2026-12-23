import React from 'react';
import { RotateCcw, ArrowLeftToLine, ArrowRightToLine, Maximize2 } from 'lucide-react';
import { HEIGHT_PRESETS } from '../data/layouts';
import { KeyboardSettings, KeyboardTheme, OneHandedMode } from '../types';

interface KeyboardResizePanelProps {
  theme: KeyboardTheme;
  settings: KeyboardSettings;
  heightPx: number;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onClose: () => void;
}

export const KeyboardResizePanel: React.FC<KeyboardResizePanelProps> = ({
  theme,
  settings,
  heightPx,
  onUpdateSettings,
  onClose,
}) => {
  const subtleBg = theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const pct = Math.round(settings.heightScale * 100);

  const handedOptions: { id: OneHandedMode; label: string; icon: React.ReactNode }[] = [
    { id: 'left', label: 'Left Hand', icon: <ArrowLeftToLine className="w-3.5 h-3.5" /> },
    { id: 'off', label: 'Full Width', icon: <Maximize2 className="w-3.5 h-3.5" /> },
    { id: 'right', label: 'Right Hand', icon: <ArrowRightToLine className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="flex flex-col justify-between w-full px-3 py-2.5 select-none"
      style={{ height: `${heightPx}px`, color: theme.keyText }}
    >
      <div className="space-y-3 overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold">Keyboard Size</div>
            <div className="text-[11px]" style={{ color: theme.keyHintText }}>
              Drag the bar above or choose a preset height
            </div>
          </div>
          <span className="text-sm font-semibold font-mono-tabular" style={{ color: theme.accentBg }}>
            {pct}%
          </span>
        </div>

        <input
          type="range"
          min={72}
          max={136}
          step={2}
          value={pct}
          onChange={(e) => onUpdateSettings({ heightScale: Number(e.target.value) / 100 })}
          className="w-full accent-blue-600 h-2 rounded-lg cursor-pointer"
          aria-label="Keyboard height percentage"
        />

        <div className="grid grid-cols-5 gap-1.5">
          {HEIGHT_PRESETS.map((preset) => {
            const active = Math.abs(settings.heightScale - preset.scale) < 0.04;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdateSettings({ heightScale: preset.scale })}
                className="px-1.5 py-2 rounded-lg text-[11px] font-medium transition-colors text-center"
                style={{
                  backgroundColor: active ? theme.accentBg : subtleBg,
                  color: active ? theme.accentText : theme.keyText,
                }}
              >
                {preset.label.replace('Extra ', 'X-')}
              </button>
            );
          })}
        </div>

        <div>
          <div className="text-[11px] font-medium mb-1.5" style={{ color: theme.keyHintText }}>
            One-Handed Mode
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {handedOptions.map((opt) => {
              const active = settings.oneHanded === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ oneHanded: opt.id })}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? theme.accentBg : subtleBg,
                    color: active ? theme.accentText : theme.keyText,
                  }}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className="flex items-center justify-between pt-2 border-t"
        style={{ borderColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}
      >
        <button
          type="button"
          onClick={() => onUpdateSettings({ heightScale: 1.0, oneHanded: 'off' })}
          className="flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium"
          style={{ backgroundColor: subtleBg, color: theme.keyText }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Size
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 h-9 rounded-lg text-xs font-semibold"
          style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
        >
          Apply
        </button>
      </div>
    </div>
  );
};
