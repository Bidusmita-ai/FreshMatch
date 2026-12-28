import { Clock, CloudOff, RefreshCw, Wifi } from 'lucide-react';
import { minutesToLabel } from '../data/marketData';
import { Translations } from '../i18n/translations';
import { Language, UserRole } from '../types/freshmatch';

interface ToolbarProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  isEffectiveOffline: boolean;
  simulatedOffline: boolean;
  onToggleSimulatedOffline: () => void;
  pendingSyncCount: number;
  isSyncing: boolean;
  onSyncNow: () => void;
  nowMin: number;
  onAdvanceHour: () => void;
  t: Translations;
}

export function Toolbar({
  role,
  onChangeRole,
  language,
  onChangeLanguage,
  isEffectiveOffline,
  simulatedOffline,
  onToggleSimulatedOffline,
  pendingSyncCount,
  isSyncing,
  onSyncNow,
  nowMin,
  onAdvanceHour,
  t,
}: ToolbarProps) {
  return (
    <div className="bg-[#F0EFEA]/80 border-b border-[#E2DFD7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left group: Role switcher + Language switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={t.toolbar.roleLabel}
            className="inline-flex items-center p-1 bg-[#E4E1D9] rounded-lg"
          >
            <button
              type="button"
              onClick={() => onChangeRole('farmer')}
              className={`min-h-[38px] px-3.5 rounded-md text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                role === 'farmer'
                  ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-xs'
                  : 'text-[#57554E] hover:text-[#1C1B18]'
              }`}
            >
              {t.toolbar.farmer}
            </button>
            <button
              type="button"
              onClick={() => onChangeRole('buyer')}
              className={`min-h-[38px] px-3.5 rounded-md text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                role === 'buyer'
                  ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-xs'
                  : 'text-[#57554E] hover:text-[#1C1B18]'
              }`}
            >
              {t.toolbar.buyer}
            </button>
          </div>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center p-1 bg-[#E4E1D9] rounded-lg"
          >
            {[
              { id: 'en' as Language, label: 'English' },
              { id: 'hi' as Language, label: 'हिन्दी' },
              { id: 'or' as Language, label: 'ଓଡ଼ିଆ' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeLanguage(item.id)}
                className={`min-h-[38px] px-3 rounded-md text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  language === item.id
                    ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-xs'
                    : 'text-[#57554E] hover:text-[#1C1B18]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right group: Market clock & Offline / Sync control */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#57554E]">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums font-medium text-[#1C1B18]">{minutesToLabel(nowMin)}</span>
            <button
              type="button"
              onClick={onAdvanceHour}
              className="min-h-[36px] px-2.5 rounded-md bg-[#FFFFFF] border border-[#D8D4C9] text-xs font-semibold text-[#1C1B18] hover:bg-[#F7F7F5] whitespace-nowrap cursor-pointer transition-colors"
            >
              {t.toolbar.advance1h}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSimulatedOffline}
              className={`min-h-[36px] px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors border ${
                isEffectiveOffline
                  ? 'bg-[#FBF3E6] border-[#E0B97A] text-[#8C4E0B]'
                  : 'bg-[#FFFFFF] border-[#D8D4C9] text-[#1F633C] hover:bg-[#EBF4EE]'
              }`}
              title={simulatedOffline ? t.toolbar.goOnline : t.toolbar.goOffline}
            >
              {isEffectiveOffline ? (
                <>
                  <CloudOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.toolbar.offline}</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.toolbar.online}</span>
                </>
              )}
            </button>

            {pendingSyncCount > 0 && (
              <button
                type="button"
                disabled={isEffectiveOffline || isSyncing}
                onClick={onSyncNow}
                className="min-h-[36px] px-3 rounded-md bg-[#1C1B18] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span className="tabular-nums">
                  {t.toolbar.syncNow} ({pendingSyncCount})
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
