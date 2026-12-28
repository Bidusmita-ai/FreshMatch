import { BarChart3, CheckCircle2, Info, PlusCircle, Store } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { PageTab, UserRole } from '../types/freshmatch';

interface HeaderProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  role: UserRole;
  t: Translations;
  openMatchCount: number;
}

export function Header({ activeTab, onSelectTab, role, t, openMatchCount }: HeaderProps) {
  const navItems: Array<{ id: PageTab; label: string }> = [
    { id: 'market', label: t.nav.market },
    { id: 'matches', label: openMatchCount > 0 ? `${t.nav.matches} (${openMatchCount})` : t.nav.matches },
    { id: 'evaluate', label: t.nav.evaluate },
    { id: 'about', label: t.nav.about },
  ];

  const primaryCta = role === 'farmer' ? t.market.addSupplyCta : t.market.addDemandCta;

  return (
    <>
      {/* Top bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-14 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2DFD7]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('market')}
            className="font-display text-xl font-bold tracking-tight text-[#1C1B18] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <svg width="24" height="24" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#C83226" />
              <circle cx="32" cy="36" r="15" fill="#FFFFFF" />
              <circle cx="32" cy="36" r="11.5" fill="#D93B2B" />
              <path d="M32 21c1.5-5 5-7 9-6-2 3.5-5 5.5-9 6z" fill="#1F633C" />
              <path d="M32 21c-1.5-4.5-4.8-6.5-8.5-5.5 1.8 3.2 4.7 5 8.5 5.5z" fill="#2A7F4F" />
            </svg>
            <span>{t.brand}</span>
          </button>

          {/* Zone 2: Clean single-line text nav links (desktop) */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1C1B18]'
                      : 'text-[#57554E] hover:text-[#1C1B18]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#C83226]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: One primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('add')}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#C83226] hover:bg-[#A6261C] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer active:scale-[0.98]"
            >
              {primaryCta}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom thumb-zone tab bar (56px compact height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E2DFD7] pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {[
            { id: 'market' as PageTab, label: t.nav.market, Icon: Store },
            { id: 'add' as PageTab, label: t.nav.add, Icon: PlusCircle },
            { id: 'matches' as PageTab, label: t.nav.matches, Icon: CheckCircle2 },
            { id: 'evaluate' as PageTab, label: t.nav.evaluate, Icon: BarChart3 },
            { id: 'about' as PageTab, label: t.nav.about, Icon: Info },
          ].map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-[#C83226]' : 'text-[#57554E]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className="truncate max-w-full px-1">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
