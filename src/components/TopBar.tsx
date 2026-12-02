import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { NAV_LABELS, UI_COPY } from '../data/mockData';
import { Language, NavSection } from '../types/bharatguide';

interface TopBarProps {
  activeSection: NavSection;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenMobileMenu: () => void;
  onSelectSection: (section: NavSection) => void;
  onNewChat: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  language,
  onChangeLanguage,
  onOpenMobileMenu,
  onSelectSection,
  onNewChat,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F8FAFC]/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile drawer trigger & contextual breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 hover:bg-slate-200/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-sm min-w-0">
            <button
              type="button"
              onClick={() => onSelectSection('home')}
              className="font-display font-semibold text-[#0B162C] hover:text-[#2E6F5E] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] rounded"
            >
              {UI_COPY.brandName}
            </button>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="text-slate-600 font-medium truncate">
              {NAV_LABELS[activeSection][language]}
            </span>
          </div>
        </div>

        {/* Right: Language Switcher & Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 border border-slate-200"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                language === 'en'
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hi')}
              aria-pressed={language === 'hi'}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                language === 'hi'
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={onNewChat}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B162C] hover:bg-[#132240] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{UI_COPY.newChatButton[language]}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
