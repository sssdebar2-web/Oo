import React from 'react';
import { Check, Download, Smartphone, X } from 'lucide-react';
import { KEYBOARD_THEMES } from '../data/themes';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { KeyboardSettings } from '../types';
import { formatDayLabel, formatShortTime } from '../utils/feedback';

interface DefaultSetupModalProps {
  open: boolean;
  settings: KeyboardSettings;
  onSavePermanentDefault: () => void;
  onClose: () => void;
}

export const DefaultSetupModal: React.FC<DefaultSetupModalProps> = ({
  open,
  settings,
  onSavePermanentDefault,
  onClose,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!open) return null;

  const activeTheme = KEYBOARD_THEMES.find((t) => t.id === settings.themeId)?.name || 'Material Light';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">
            Set Permanent Default Keyboard
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup modal"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="text-xs font-semibold text-slate-900">
              Current Keyboard Profile
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <div className="text-slate-400 text-[11px]">Language</div>
                <div className="font-medium text-slate-900 font-bengali mt-0.5">
                  {settings.language === 'en'
                    ? 'English'
                    : settings.language === 'bn-phonetic'
                      ? 'EN → বাংলা'
                      : 'বাংলা'}
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-[11px]">Theme</div>
                <div className="font-medium text-slate-900 mt-0.5 truncate">{activeTheme}</div>
              </div>
              <div>
                <div className="text-slate-400 text-[11px]">Size</div>
                <div className="font-medium text-slate-900 font-mono-tabular mt-0.5">
                  {Math.round(settings.heightScale * 100)}%
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onSavePermanentDefault}
              className="w-full mt-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1558B0] transition-colors"
            >
              <Check className="w-4 h-4" />
              {settings.isDefaultPinned
                ? 'Update Permanent Default'
                : 'Save as Permanent Default'}
            </button>

            {settings.permanentDefaultSavedAt && (
              <p className="text-[11px] text-center text-slate-500 font-mono-tabular">
                Saved {formatDayLabel(settings.permanentDefaultSavedAt)} at{' '}
                {formatShortTime(settings.permanentDefaultSavedAt)}
              </p>
            )}
          </div>

          {!isInstalled && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Smartphone className="w-4 h-4 text-[#1A73E8]" />
                Install on Home Screen (PWA)
              </div>
              {isInstallable ? (
                <button
                  type="button"
                  onClick={install}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  <Download className="w-4 h-4" />
                  Install BornoBoard App
                </button>
              ) : isIOS ? (
                <p className="text-xs text-slate-700 leading-relaxed">
                  In Safari, tap the <strong>Share</strong> icon and select{' '}
                  <strong>Add to Home Screen</strong> to keep BornoBoard pinned like a native app.
                </p>
              ) : (
                <p className="text-xs text-slate-700 leading-relaxed">
                  Open your browser menu (⋮) and choose <strong>Add to Home screen</strong> or{' '}
                  <strong>Install app</strong> for instant full-screen access offline.
                </p>
              )}
            </div>
          )}

          <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <h3 className="font-semibold text-slate-900">
              Use Bengali keyboard across all Android & iPhone apps
            </h3>
            <p className="font-bengali">
              ব্রাউজার সিকিউরিটির কারণে ওয়েব অ্যাপ সরাসরি অন্য অ্যাপের সিস্টেম কীবোর্ড পরিবর্তন করতে পারে না। ফোনে স্থায়ীভাবে সেট করতে নিচের ধাপগুলো অনুসরণ করুন:
            </p>
            <ol className="list-decimal pl-4 space-y-1 text-slate-700">
              <li>
                <strong>Android:</strong> Settings → System → Languages & input → On-screen keyboard → select default keyboard.
              </li>
              <li>
                <strong>iPhone:</strong> Settings → General → Keyboard → Keyboards → Add New Keyboard → Bengali.
              </li>
            </ol>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
