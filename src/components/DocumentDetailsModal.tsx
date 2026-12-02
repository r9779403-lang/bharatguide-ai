import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  MessageSquare,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DemoDocument, DocumentStatus, Language } from '../types/bharatguide';

interface DocumentDetailsModalProps {
  document: DemoDocument | null;
  language: Language;
  onClose: () => void;
  onAskAboutDocument: (doc: DemoDocument) => void;
  onRetryProcessing: (docId: string) => void;
}

const STATUS_STYLES: Record<
  DocumentStatus,
  { className: string; label: Record<Language, string>; icon: React.ComponentType<{ className?: string }> }
> = {
  Uploaded: {
    className: 'bg-[#EEF2F7] text-[#0B162C] border-[#0B162C]/15',
    label: { en: 'Uploaded', hi: 'अपलोड किया गया' },
    icon: Upload,
  },
  Processing: {
    className: 'bg-[#FDF4EE] text-[#B95214] border-[#D96B27]/25',
    label: { en: 'Processing', hi: 'प्रोसेसिंग' },
    icon: Loader2,
  },
  Ready: {
    className: 'bg-[#E8F2EE] text-[#24594B] border-[#2E6F5E]/25',
    label: { en: 'Ready', hi: 'तैयार' },
    icon: CheckCircle2,
  },
  Failed: {
    className: 'bg-red-50 text-red-700 border-red-200',
    label: { en: 'Failed', hi: 'विफल' },
    icon: AlertCircle,
  },
};

export const DocumentDetailsModal: React.FC<DocumentDetailsModalProps> = ({
  document,
  language,
  onClose,
  onAskAboutDocument,
  onRetryProcessing,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'preview'>('details');

  useEffect(() => {
    setActiveTab(document?.objectUrl ? 'preview' : 'details');
  }, [document]);

  useEffect(() => {
    if (!document) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [document, onClose]);

  if (!document) return null;

  const statusMeta = STATUS_STYLES[document.status];
  const StatusIcon = statusMeta.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#071021]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-semibold ${statusMeta.className}`}
              >
                <StatusIcon
                  className={`w-3.5 h-3.5 ${
                    document.status === 'Processing' ? 'animate-spin' : ''
                  }`}
                />
                <span>{statusMeta.label[language]}</span>
              </span>
              <span className="text-xs text-slate-500">
                {document.category} · {document.sizeLabel} ·{' '}
                <span className="tabular-nums">{document.uploadedAt}</span>
              </span>
            </div>
            <h2
              id="doc-details-title"
              className="font-display text-lg font-semibold text-[#0B162C] leading-snug"
            >
              {document.title}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-500 truncate">
              {document.filename}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document details"
            className="p-2 -mr-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Preview / Details Switcher when local PDF blob exists */}
        {document.objectUrl && (
          <div className="px-6 pt-3 border-b border-slate-100 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'preview'
                  ? 'border-[#0B162C] text-[#0B162C]'
                  : 'border-transparent text-slate-500 hover:text-[#0B162C]'
              }`}
            >
              {language === 'hi' ? 'PDF पूर्वावलोकन' : 'PDF Preview'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'details'
                  ? 'border-[#0B162C] text-[#0B162C]'
                  : 'border-transparent text-slate-500 hover:text-[#0B162C]'
              }`}
            >
              {language === 'hi' ? 'दस्तावेज़ विवरण' : 'Document Details'}
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {activeTab === 'preview' && document.objectUrl ? (
            <div className="space-y-3">
              <iframe
                src={document.objectUrl}
                title={document.filename}
                className="w-full h-[380px] rounded-xl border border-slate-200 bg-slate-50"
              />
              <p className="text-xs text-slate-500">
                {language === 'hi'
                  ? 'यह स्थानीय ब्राउज़र सत्र से लाइव PDF पूर्वावलोकन है (किसी सर्वर पर अपलोड नहीं किया गया)।'
                  : 'Local browser session PDF preview only. No file has been uploaded to a remote server.'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 px-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs">
                <div>
                  <span className="block text-slate-500">
                    {language === 'hi' ? 'श्रेणी' : 'Category'}
                  </span>
                  <span className="mt-0.5 block font-semibold text-[#0B162C]">
                    {document.category}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">
                    {language === 'hi' ? 'आकार' : 'File Size'}
                  </span>
                  <span className="mt-0.5 block font-semibold text-[#0B162C] tabular-nums">
                    {document.sizeLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">
                    {language === 'hi' ? 'पृष्ठ' : 'Est. Pages'}
                  </span>
                  <span className="mt-0.5 block font-semibold text-[#0B162C] tabular-nums">
                    {document.pageCount}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">
                    {language === 'hi' ? 'अपलोड तिथि' : 'Upload Date'}
                  </span>
                  <span className="mt-0.5 block font-semibold text-[#0B162C] tabular-nums">
                    {document.uploadedAt}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500">
                  {language === 'hi' ? 'नमूना सामग्री अंश (डेमो)' : 'Sample Excerpt (Demo Preview)'}
                </p>
                <div className="p-4 rounded-xl bg-[#F3F8F6] border border-[#2E6F5E]/20 text-sm text-[#0F172A] leading-relaxed">
                  {document.sampleExcerpt}
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                {language === 'hi'
                  ? 'अस्वीकरण: यहाँ दिखाए गए डेमो दस्तावेज़ केवल प्रोटोटाइप परीक्षण के लिए हैं और इनमें सत्यापित या आधिकारिक सरकारी जानकारी शामिल नहीं है।'
                  : 'Demo Notice: Preloaded sample documents are illustrative prototype entries only and do not represent verified or official government circulars.'}
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {document.status === 'Failed' && (
              <button
                type="button"
                onClick={() => onRetryProcessing(document.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B162C]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'पुनः प्रयास करें' : 'Retry Processing'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </button>

            <button
              type="button"
              disabled={document.status === 'Failed'}
              onClick={() => {
                onClose();
                onAskAboutDocument(document);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B162C] hover:bg-[#132240] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'AI से पूछें' : 'Ask BharatGuide'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface DeleteConfirmModalProps {
  document: DemoDocument | null;
  language: Language;
  onCancel: () => void;
  onConfirmDelete: (docId: string) => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  document,
  language,
  onCancel,
  onConfirmDelete,
}) => {
  useEffect(() => {
    if (!document) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [document, onCancel]);

  if (!document) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071021]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2
              id="delete-confirm-title"
              className="font-display text-base font-semibold text-[#0B162C]"
            >
              {language === 'hi' ? 'दस्तावेज़ हटाएँ?' : 'Delete document?'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'क्या आप वाकई इस दस्तावेज़ को अपनी लाइब्रेरी से हटाना चाहते हैं?'
                : 'Are you sure you want to remove this file from your local demo library?'}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-xs font-mono text-[#0B162C] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{document.filename}</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            {language === 'hi' ? 'रद्द करें' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(document.id)}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            {language === 'hi' ? 'हटाएँ' : 'Delete Document'}
          </button>
        </div>
      </div>
    </div>
  );
};
