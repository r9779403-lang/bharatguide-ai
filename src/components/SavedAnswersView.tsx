import React, { useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink, Search, Trash2 } from 'lucide-react';
import { Language, SavedAnswerItem, SourceCitation } from '../types/bharatguide';

interface SavedAnswersViewProps {
  language: Language;
  savedAnswers: SavedAnswerItem[];
  onRemoveSaved: (id: string) => void;
  onViewSource: (citation: SourceCitation) => void;
  onOpenInAssistant: (question: string) => void;
}

export const SavedAnswersView: React.FC<SavedAnswersViewProps> = ({
  language,
  savedAnswers,
  onRemoveSaved,
  onViewSource,
  onOpenInAssistant,
}) => {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = savedAnswers.filter((item) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      item.question.toLowerCase().includes(term) ||
      item.answerSummary.toLowerCase().includes(term)
    );
  });

  const handleCopy = async (item: SavedAnswerItem) => {
    try {
      await navigator.clipboard.writeText(`${item.question}\n\n${item.answerSummary}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B162C]">
            {language === 'hi' ? 'सहेजे गए उत्तर' : 'Saved Answers'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {language === 'hi'
              ? 'त्वरित संदर्भ के लिए आपके द्वारा बुकमार्क किए गए स्रोत-आधारित उत्तर।'
              : 'Bookmarked explanations and checklists saved from your AI Assistant sessions.'}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'hi' ? 'सहेजे गए उत्तर खोजें...' : 'Search saved answers...'}
            aria-label={language === 'hi' ? 'सहेजे गए उत्तर खोजें' : 'Search saved answers'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0B162C]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="font-display text-base font-semibold text-[#0B162C]">
            {language === 'hi' ? 'कोई सहेजा गया उत्तर नहीं है' : 'No saved answers yet'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {language === 'hi'
              ? 'AI सहायक में किसी भी उत्तर पर "उत्तर सहेजें" दबाकर उसे यहाँ सुरक्षित करें।'
              : 'Click "Save answer" on any response in the AI Assistant to bookmark it here for quick reference.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 mb-1 tabular-nums">
                    {item.savedAt} · {item.language === 'hi' ? 'हिन्दी' : 'English'}
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#0B162C]">
                    {item.question}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveSaved(item.id)}
                  aria-label="Remove saved answer"
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {item.answerSummary}
              </p>

              {item.citations.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {item.citations.map((cit) => (
                    <button
                      key={cit.id}
                      type="button"
                      onClick={() => onViewSource(cit)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 hover:border-[#2E6F5E] text-xs font-medium text-[#0B162C]"
                    >
                      <span>{cit.documentTitle}</span>
                      <span className="font-mono text-[#24594B]">p.{cit.pageNumber}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0B162C]"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2E6F5E]" />
                      <span className="text-[#2E6F5E]">
                        {language === 'hi' ? 'कॉपी हो गया' : 'Copied'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{language === 'hi' ? 'उत्तर कॉपी करें' : 'Copy answer'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenInAssistant(item.question)}
                  className="text-xs font-semibold text-[#2E6F5E] hover:text-[#0B162C]"
                >
                  {language === 'hi' ? 'चैट में पुनः पूछें →' : 'Follow up in Assistant →'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
