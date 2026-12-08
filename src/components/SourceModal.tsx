import React, { useEffect } from 'react';
import { BookOpen, FileText, X } from 'lucide-react';
import { Language, SourceCitation } from '../types/bharatguide';

interface SourceModalProps {
  citation: SourceCitation | null;
  language: Language;
  onClose: () => void;
}

export const SourceModal: React.FC<SourceModalProps> = ({
  citation,
  language,
  onClose,
}) => {
  useEffect(() => {
    if (!citation) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [citation, onClose]);

  if (!citation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#071021]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
              <span>{citation.sourceType}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {citation.pageNumber ? (language === 'hi' ? `पृष्ठ ${citation.pageNumber}` : `Page ${citation.pageNumber}`) : (language === 'hi' ? 'पृष्ठ संख्या उपलब्ध नहीं' : 'Page number unavailable')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{citation.lastUpdated}</span>
            </div>
            <h3
              id="source-modal-title"
              className="font-display text-lg font-semibold text-[#0B162C] leading-snug"
            >
              {citation.documentTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close source viewer"
            className="p-2 -mr-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#2E6F5E]">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{citation.sectionHeading}</span>
          </div>

          <div className="p-5 rounded-xl bg-[#F3F8F6] border border-[#2E6F5E]/20 text-[15px] leading-relaxed text-[#0F172A]">
            {citation.excerpt || (language === 'hi' ? 'OpenAI File Search ने इस PDF को उत्तर के स्रोत के रूप में लौटाया है। इस citation में अलग से page excerpt उपलब्ध नहीं है।' : 'OpenAI File Search returned this PDF as a source. A separate page excerpt is not available in this citation.')}
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {language === 'hi'
                  ? 'यह स्रोत OpenAI PDF retrieval से मिला है।'
                  : 'Source returned by OpenAI PDF retrieval.'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#0B162C] hover:bg-[#132240] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
