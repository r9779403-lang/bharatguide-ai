import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  FileCheck2,
  FileSearch,
  GraduationCap,
  Landmark,
  Languages,
  Paperclip,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  POPULAR_QUESTIONS,
  QUICK_ACCESS_CARDS,
  TRUST_PILLARS,
  UI_COPY,
} from '../data/mockData';
import {
  DemoDocument,
  Language,
  NavSection,
  RecentActivityItem,
} from '../types/bharatguide';

interface HomeDashboardProps {
  language: Language;
  recentActivity: RecentActivityItem[];
  onAskQuestion: (query: string, promptKey?: string, doc?: DemoDocument | null) => void;
  onNavigate: (section: NavSection) => void;
  onUploadPdfFile: (file: File) => DemoDocument;
}

const CATEGORY_ICONS = {
  scholarship: GraduationCap,
  scheme: Landmark,
  education: BookOpen,
  document: FileSearch,
};

const CATEGORY_TONES = {
  saffron: 'bg-[#FDF4EE] text-[#B95214] border-[#D96B27]/20',
  sage: 'bg-[#E8F2EE] text-[#24594B] border-[#2E6F5E]/20',
  navy: 'bg-[#EEF2F7] text-[#0B162C] border-[#0B162C]/15',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

const TRUST_ICONS = [ShieldCheck, FileCheck2, Languages, Eye];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  language,
  recentActivity,
  onAskQuestion,
  onNavigate,
  onUploadPdfFile,
}) => {
  const [query, setQuery] = useState('');
  const [attachedDoc, setAttachedDoc] = useState<DemoDocument | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed && !attachedDoc) {
      onNavigate('assistant');
      return;
    }
    const effectiveQuery =
      trimmed ||
      (language === 'hi'
        ? `${attachedDoc?.filename} का मुख्य सारांश और आवश्यक दस्तावेज़ समझाएँ।`
        : `Summarize the key eligibility and document requirements from ${attachedDoc?.filename}.`);
    onAskQuestion(effectiveQuery, undefined, attachedDoc);
    setQuery('');
    setAttachedDoc(null);
    setUploadError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setUploadError(
        language === 'hi'
          ? 'कृपया केवल PDF (.pdf) फ़ाइल चुनें।'
          : 'Please select a valid PDF (.pdf) file.'
      );
      e.target.value = '';
      return;
    }
    setUploadError(null);
    const newDoc = onUploadPdfFile(file);
    setAttachedDoc(newDoc);
    e.target.value = '';
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
      {/* Main Hero Section */}
      <section aria-labelledby="hero-headline" className="max-w-4xl">
        <p className="text-xs font-medium text-slate-500 mb-3">
          {UI_COPY.demoBannerNote[language]}
        </p>

        <h1
          id="hero-headline"
          className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B162C] leading-[1.12] text-balance"
        >
          {UI_COPY.tagline[language]}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
          {UI_COPY.heroSubheadline[language]}
        </p>

        {/* Prominent Search / Chat Input */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 bg-white rounded-2xl border border-slate-200/90 shadow-sm focus-within:border-[#0B162C] focus-within:ring-2 focus-within:ring-[#0B162C]/10 transition-all p-3 sm:p-4"
        >
          <div className="flex items-start gap-3">
            <Search className="w-5 h-5 text-slate-400 mt-2.5 ml-1 shrink-0" />
            <textarea
              rows={2}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={UI_COPY.searchPlaceholder[language]}
              aria-label={UI_COPY.searchPlaceholder[language]}
              className="w-full resize-none bg-transparent py-1.5 text-[15px] sm:text-base text-[#0F172A] placeholder:text-slate-400 focus:outline-none leading-relaxed"
            />
          </div>

          {uploadError && (
            <p className="mt-2 mx-1 text-xs text-red-600" role="alert">
              {uploadError}
            </p>
          )}

          {attachedDoc && (
            <div className="mt-2 mx-1 flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#F3F8F6] border border-[#2E6F5E]/20 text-xs text-[#24594B]">
              <span className="truncate font-medium">
                {language === 'hi' ? 'चयनित PDF:' : 'Attached PDF:'} {attachedDoc.filename}{' '}
                <span className="text-slate-500 font-normal">({attachedDoc.sizeLabel})</span>
              </span>
              <button
                type="button"
                onClick={() => setAttachedDoc(null)}
                className="font-medium underline hover:text-[#0B162C] shrink-0"
              >
                {language === 'hi' ? 'हटाएँ' : 'Remove'}
              </button>
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload PDF file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <Paperclip className="w-4 h-4 text-[#2E6F5E] shrink-0" />
                <span>{UI_COPY.uploadPdfButton[language]}</span>
              </button>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#132240] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
            >
              <span>{UI_COPY.askButton[language]}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </form>
      </section>

      {/* Quick Access Category Cards */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2
            id="quick-access-heading"
            className="font-display text-lg font-semibold text-[#0B162C]"
          >
            {UI_COPY.quickAccessTitle[language]}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {QUICK_ACCESS_CARDS.map((card) => {
            const Icon = CATEGORY_ICONS[card.iconKey];
            const toneClass = CATEGORY_TONES[card.accentTone];

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.targetSection)}
                className="group text-left bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-[#0B162C]/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <div>
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${toneClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-[15px] font-semibold text-[#0B162C] leading-snug">
                    {card.title[language]}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {card.description[language]}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2E6F5E] group-hover:text-[#0B162C] transition-colors">
                  <span>{card.actionLabel[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Questions + Recent Activity Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Popular Questions */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B162C]">
              {UI_COPY.popularQuestionsTitle[language]}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {POPULAR_QUESTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onAskQuestion(item.question[language], item.promptKey)}
                className="group text-left bg-white rounded-xl border border-slate-200/90 p-4 hover:border-[#2E6F5E]/50 hover:bg-[#F3F8F6]/45 transition-all duration-150 flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <span className="text-xs font-medium text-slate-500">
                  {item.category[language]}
                </span>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[14px] font-medium text-[#0B162C] leading-snug">
                    {item.question[language]}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2E6F5E] shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B162C]">
              {UI_COPY.recentActivityTitle[language]}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="text-xs font-semibold text-[#2E6F5E] hover:text-[#0B162C] transition-colors whitespace-nowrap"
            >
              {UI_COPY.viewAll[language]}
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100">
            {recentActivity.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onAskQuestion(item.question[language], item.promptKey)}
                className="w-full text-left px-5 py-4 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-3 first:rounded-t-2xl last:rounded-b-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0B162C] line-clamp-2 leading-snug">
                    {item.question[language]}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span>{item.category[language]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.timeAgo[language]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{item.languageLabel}</span>
                  </div>
                </div>
                <Clock className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Source Section */}
      <section
        aria-labelledby="trust-heading"
        className="rounded-2xl bg-[#F3F8F6] border border-[#2E6F5E]/20 p-6 sm:p-8"
      >
        <div className="max-w-2xl mb-6">
          <h2
            id="trust-heading"
            className="font-display text-xl font-semibold text-[#0B162C]"
          >
            {UI_COPY.trustTitle[language]}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {language === 'hi'
              ? 'हर उत्तर स्रोत-संदर्भ के साथ प्रस्तुत किया जाता है ताकि आप आसानी से जांच कर सकें।'
              : 'Designed so every citizen and student can verify explanations against primary source pages.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_PILLARS.map((pillar, idx) => {
            const Icon = TRUST_ICONS[idx] || ShieldCheck;
            return (
              <div key={pillar.id} className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-white border border-[#2E6F5E]/20 flex items-center justify-center text-[#2E6F5E]">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-display text-[15px] font-semibold text-[#0B162C]">
                  {pillar.title[language]}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pillar.description[language]}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
