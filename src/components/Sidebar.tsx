import React, { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  FileText,
  GraduationCap,
  Home,
  Landmark,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';
import { NAV_LABELS, USER_PROFILE } from '../data/mockData';
import { Language, NavSection } from '../types/bharatguide';
import { Logo } from './Logo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: Language;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  savedCount: number;
  documentCount: number;
}

const NAV_ITEMS: { id: NavSection; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', icon: Home },
  { id: 'assistant', icon: MessageSquare },
  { id: 'scholarships', icon: GraduationCap },
  { id: 'schemes', icon: Landmark },
  { id: 'education', icon: BookOpen },
  { id: 'documents', icon: FileText },
  { id: 'saved', icon: Bookmark },
  { id: 'settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  language,
  mobileOpen,
  onCloseMobile,
  savedCount,
  documentCount,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleNavigate = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col bg-[#0B162C] text-slate-100 select-none">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] rounded-lg"
        >
          <Logo size={34} variant="dark" />
          <div className="min-w-0">
            <span className="block font-display text-[15px] font-semibold tracking-tight text-white whitespace-nowrap">
              BharatGuide AI
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary Navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeSection === id;
          const count =
            id === 'saved' ? savedCount : id === 'documents' ? documentCount : null;

          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                isActive
                  ? 'bg-white/12 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-[#E57A35]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate whitespace-nowrap">{NAV_LABELS[id][language]}</span>
              </span>
              {count !== null && (
                <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile Section */}
      <div className="p-4 border-t border-white/10">
        <button
          type="button"
          onClick={() => handleNavigate('settings')}
          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.06] transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
        >
          {!avatarFailed ? (
            <img
              src={USER_PROFILE.avatarPath}
              alt={USER_PROFILE.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-9 h-9 rounded-full object-cover border border-white/15 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#1E3358] text-white text-xs font-semibold flex items-center justify-center border border-white/15 shrink-0">
              {USER_PROFILE.initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-white truncate">
              {USER_PROFILE.name}
            </p>
            <p className="text-[12px] text-slate-400 truncate">
              {USER_PROFILE.role[language]}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200/80">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#071021]/60 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[82vw] h-full z-10 shadow-2xl">
            {renderSidebarBody()}
          </aside>
        </div>
      )}
    </>
  );
};
