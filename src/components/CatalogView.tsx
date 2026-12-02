import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { DemoCatalogItem, Language } from '../types/bharatguide';

interface CatalogViewProps {
  title: string;
  subtitle: string;
  items: DemoCatalogItem[];
  language: Language;
  filterOptions: { key: string; label: Record<Language, string> }[];
  onAskAboutItem: (item: DemoCatalogItem) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  title,
  subtitle,
  items,
  language,
  filterOptions,
  onAskAboutItem,
}) => {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesFilter = activeFilter === 'all' || item.filterKey === activeFilter;
      if (!matchesFilter) return false;
      if (!term) return true;
      return (
        item.title[language].toLowerCase().includes(term) ||
        item.summary[language].toLowerCase().includes(term) ||
        item.provider[language].toLowerCase().includes(term)
      );
    });
  }, [items, activeFilter, search, language]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500 mb-2">
          {language === 'hi'
            ? 'उदाहरण डेमो कैटलॉग · वास्तविक सरकारी योजना डेटा नहीं'
            : 'Illustrative Demo Catalog · Sample entries only'}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B162C]">
          {title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter items"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 border border-slate-200 self-start"
        >
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setActiveFilter(opt.key)}
              aria-pressed={activeFilter === opt.key}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                activeFilter === opt.key
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              {opt.label[language]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'hi' ? 'सूची में खोजें...' : 'Filter demo entries...'}
            aria-label={language === 'hi' ? 'सूची में खोजें' : 'Filter demo entries'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0B162C]"
          />
        </div>
      </div>

      {/* Results Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#0B162C]">
            {language === 'hi' ? 'कोई मेल खाने वाली प्रविष्टि नहीं मिली' : 'No matching demo entries'}
          </p>
          <p className="text-sm text-slate-600">
            {language === 'hi'
              ? 'कृपया खोज शब्द बदलें या सभी फ़िल्टर रीसेट करें।'
              : 'Try clearing your search term or resetting the category filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActiveFilter('all');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-[#0B162C] text-white text-xs font-semibold"
          >
            {language === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between gap-5 hover:border-[#0B162C]/30 transition-colors"
            >
              <div className="space-y-3">
                <div className="text-xs text-slate-500">
                  {item.provider[language]}
                </div>
                <h2 className="font-display text-lg font-semibold text-[#0B162C] leading-snug">
                  {item.title[language]}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.summary[language]}
                </p>
                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <p>{item.keyEligibility[language]}</p>
                  <p className="font-mono tabular-nums text-[#24594B]">
                    {item.timelineLabel[language]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAskAboutItem(item)}
                className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#0B162C] text-[#0B162C] hover:text-white border border-slate-200 hover:border-[#0B162C] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <span>
                  {language === 'hi' ? 'AI से सरल भाषा में पूछें' : 'Explain with BharatGuide AI'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
