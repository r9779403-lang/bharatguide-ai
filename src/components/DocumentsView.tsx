import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  MessageSquare,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DemoDocument,
  DocumentCategory,
  DocumentStatus,
  Language,
} from '../types/bharatguide';
import { DeleteConfirmModal, DocumentDetailsModal } from './DocumentDetailsModal';

interface DocumentsViewProps {
  language: Language;
  documents: DemoDocument[];
  onUploadPdfFiles: (
    files: File[],
    category: DocumentCategory
  ) => {
    added: DemoDocument[];
    duplicates: string[];
    invalid: string[];
  };
  onAskAboutDocument: (doc: DemoDocument) => void;
  onDeleteDocument: (docId: string) => void;
  onRetryProcessing: (docId: string) => void;
  onRestoreDemoDocuments: () => void;
}

interface PendingUploadFile {
  id: string;
  file: File;
  sizeLabel: string;
}

const CATEGORIES: DocumentCategory[] = [
  'Scholarships',
  'Government Schemes',
  'Education',
  'Admissions',
  'Other',
];

const STATUSES: DocumentStatus[] = ['Uploaded', 'Processing', 'Ready', 'Failed'];

const STATUS_BADGE: Record<
  DocumentStatus,
  {
    className: string;
    label: Record<Language, string>;
    icon: React.ComponentType<{ className?: string }>;
  }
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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  language,
  documents,
  onUploadPdfFiles,
  onAskAboutDocument,
  onDeleteDocument,
  onRetryProcessing,
  onRestoreDemoDocuments,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>('Scholarships');
  const [pendingFiles, setPendingFiles] = useState<PendingUploadFile[]>([]);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory | 'all'>('all');

  const [selectedDocForDetails, setSelectedDocForDetails] = useState<DemoDocument | null>(
    null
  );
  const [docPendingDelete, setDocPendingDelete] = useState<DemoDocument | null>(null);

  const totalCount = documents.length;
  const readyCount = documents.filter((d) => d.status === 'Ready').length;
  const processingCount = documents.filter(
    (d) => d.status === 'Processing' || d.status === 'Uploaded'
  ).length;
  const failedCount = documents.filter((d) => d.status === 'Failed').length;

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || categoryFilter !== 'all';

  const filteredDocuments = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && doc.category !== categoryFilter) return false;
      if (!term) return true;
      return (
        doc.filename.toLowerCase().includes(term) ||
        doc.title.toLowerCase().includes(term)
      );
    });
  }, [documents, searchQuery, statusFilter, categoryFilter]);

  const activeUploadQueue = useMemo(
    () =>
      documents.filter(
        (doc) =>
          doc.isUserUploaded &&
          (doc.status === 'Uploaded' || doc.status === 'Processing')
      ),
    [documents]
  );

  const stageSelectedFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    const invalidNames: string[] = [];
    const duplicateNames: string[] = [];
    const newlyStaged: PendingUploadFile[] = [];

    const existingNames = new Set([
      ...documents.map((d) => d.filename.toLowerCase()),
      ...pendingFiles.map((p) => p.file.name.toLowerCase()),
    ]);

    for (const file of files) {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        invalidNames.push(file.name);
        continue;
      }

      if (existingNames.has(file.name.toLowerCase())) {
        duplicateNames.push(file.name);
        continue;
      }

      existingNames.add(file.name.toLowerCase());
      newlyStaged.push({
        id: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        sizeLabel: formatFileSize(file.size),
      });
    }

    if (newlyStaged.length > 0) {
      setPendingFiles((prev) => [...prev, ...newlyStaged]);
    }

    if (invalidNames.length > 0) {
      setFeedbackBanner({
        type: 'error',
        message:
          language === 'hi'
            ? `असमर्थित फ़ाइल अस्वीकृत (${invalidNames.join(', ')})। कृपया केवल PDF (.pdf) फ़ाइलें चुनें।`
            : `Unsupported file type rejected (${invalidNames.join(', ')}). Only PDF (.pdf) files are allowed.`,
      });
    } else if (duplicateNames.length > 0 && newlyStaged.length === 0) {
      setFeedbackBanner({
        type: 'error',
        message:
          language === 'hi'
            ? `डुप्लिकेट फ़ाइल छोड़ी गई: ${duplicateNames.join(', ')} पहले से मौजूद है।`
            : `Duplicate file skipped: ${duplicateNames.join(', ')} is already selected or in your library.`,
      });
    } else if (duplicateNames.length > 0) {
      setFeedbackBanner({
        type: 'success',
        message:
          language === 'hi'
            ? `${newlyStaged.length} PDF चयनित (${duplicateNames.length} डुप्लिकेट छोड़ी गई)।`
            : `${newlyStaged.length} PDF selected (${duplicateNames.length} duplicate skipped).`,
      });
    } else {
      setFeedbackBanner(null);
    }
  };

  const handleRemovePendingFile = (pendingId: string) => {
    setPendingFiles((prev) => prev.filter((item) => item.id !== pendingId));
  };

  const handleConfirmUploadPending = () => {
    if (pendingFiles.length === 0) return;
    const filesToUpload = pendingFiles.map((item) => item.file);
    const result = onUploadPdfFiles(filesToUpload, uploadCategory);
    setPendingFiles([]);

    if (result.added.length > 0) {
      setFeedbackBanner({
        type: 'success',
        message:
          language === 'hi'
            ? `${result.added.length} PDF सफलतापूर्वक अपलोड की गईं (${uploadCategory}) — सिम्युलेटेड प्रोसेसिंग चल रही है।`
            : `Uploaded ${result.added.length} PDF${result.added.length > 1 ? 's' : ''} to ${uploadCategory} — simulated demo processing started.`,
      });
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    stageSelectedFiles(e.target.files);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    stageSelectedFiles(e.dataTransfer.files);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  const renderStatusBadge = (status: DocumentStatus) => {
    const meta = STATUS_BADGE[status];
    const Icon = meta.icon;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${meta.className}`}
      >
        <Icon
          className={`w-3.5 h-3.5 shrink-0 ${status === 'Processing' ? 'animate-spin' : ''}`}
        />
        <span>{meta.label[language]}</span>
      </span>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            {language === 'hi'
              ? 'दस्तावेज़ कार्यक्षेत्र · सिम्युलेटेड ब्राउज़र डेमो (कोई सर्वर संग्रहण नहीं)'
              : 'Document Library · Simulated Browser Demo (No Server Storage)'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B162C]">
            {language === 'hi' ? 'मेरे दस्तावेज़' : 'My Documents'}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            {language === 'hi'
              ? 'BharatGuide AI के लिए अपने ज्ञान स्रोतों का प्रबंधन करें।'
              : 'Manage your knowledge sources for BharatGuide AI.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B162C] hover:bg-[#132240] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
        >
          <Upload className="w-4 h-4" />
          <span>{language === 'hi' ? 'फ़ाइलें चुनें' : 'Browse Files'}</span>
        </button>
      </div>

      {/* Document Count Summary Cards (Total, Ready, Processing, Failed) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {language === 'hi' ? 'कुल दस्तावेज़' : 'Total Documents'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#0B162C] tabular-nums">
              {totalCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EEF2F7] text-[#0B162C] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {language === 'hi' ? 'तैयार' : 'Ready'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#24594B] tabular-nums">
              {readyCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E8F2EE] text-[#24594B] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {language === 'hi' ? 'प्रोसेसिंग' : 'Processing'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#B95214] tabular-nums">
              {processingCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FDF4EE] text-[#B95214] flex items-center justify-center shrink-0">
            <Loader2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {language === 'hi' ? 'विफल' : 'Failed'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-red-700 tabular-nums">
              {failedCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Drag & Drop PDF Upload Area */}
      <section aria-labelledby="upload-section-heading" className="space-y-4">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed transition-colors p-5 sm:p-8 bg-white ${
            isDragging
              ? 'border-[#2E6F5E] bg-[#F3F8F6]'
              : 'border-slate-300 hover:border-[#0B162C]/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
            aria-label="Browse PDF files"
          />

          <div className="max-w-xl mx-auto text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E8F2EE] text-[#24594B] flex items-center justify-center mx-auto">
              <Upload className="w-5 h-5" />
            </div>

            <div>
              <h2
                id="upload-section-heading"
                className="font-display text-base sm:text-lg font-semibold text-[#0B162C]"
              >
                {language === 'hi'
                  ? 'PDF फ़ाइलें यहाँ खींचें और छोड़ें'
                  : 'Drag and drop PDF files here'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {language === 'hi'
                  ? 'केवल .pdf फ़ाइलें स्वीकार की जाती हैं। एक साथ कई फ़ाइलें चुनें।'
                  : 'PDF files only. Select multiple files and choose a category before uploading.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                <span>{language === 'hi' ? 'श्रेणी:' : 'Category:'}</span>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
                  aria-label="Select upload category"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs font-medium text-[#0B162C] focus:outline-none focus:border-[#0B162C]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B162C] hover:bg-[#132240] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <FolderOpen className="w-4 h-4" />
                <span>{language === 'hi' ? 'फ़ाइलें ब्राउज़ करें' : 'Browse Files'}</span>
              </button>
            </div>
          </div>

          {/* Selected Files Staging List (Removable Before Upload) */}
          {pendingFiles.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#0B162C]">
                  {language === 'hi'
                    ? `अपलोड के लिए चयनित (${pendingFiles.length})`
                    : `Selected for upload (${pendingFiles.length})`}
                </p>
                <button
                  type="button"
                  onClick={handleConfirmUploadPending}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2E6F5E] hover:bg-[#24594B] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {language === 'hi'
                      ? `${pendingFiles.length} PDF अपलोड करें`
                      : `Upload ${pendingFiles.length} PDF${pendingFiles.length > 1 ? 's' : ''}`}
                  </span>
                </button>
              </div>

              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                {pendingFiles.map((item) => (
                  <li
                    key={item.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-[#0B162C] shrink-0" />
                      <span className="font-mono text-xs font-medium text-[#0B162C] truncate">
                        {item.file.name}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums shrink-0">
                        {item.sizeLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemovePendingFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">
                        {language === 'hi' ? 'हटाएँ' : 'Remove'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Upload Validation / Success Notification Banner */}
        {feedbackBanner && (
          <div
            role={feedbackBanner.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm ${
              feedbackBanner.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-[#F3F8F6] border-[#2E6F5E]/25 text-[#24594B]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {feedbackBanner.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span className="leading-snug">{feedbackBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Dismiss message"
              className="p-1 rounded hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Active Simulated Upload Progress Strip */}
        {activeUploadQueue.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3">
            <p className="text-xs font-semibold text-[#0B162C]">
              {language === 'hi'
                ? 'सिम्युलेटेड अपलोड और प्रोसेसिंग प्रगति'
                : 'Simulated Upload & Processing Progress'}
            </p>
            <div className="space-y-3">
              {activeUploadQueue.map((item) => {
                const progress = item.uploadProgress ?? (item.status === 'Uploaded' ? 35 : 75);
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-[#0B162C] truncate">
                        {item.filename} ·{' '}
                        <span className="text-slate-500 font-sans">{item.sizeLabel}</span>
                      </span>
                      <span className="font-mono tabular-nums text-[#B95214] font-medium shrink-0">
                        {item.status} · {progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2E6F5E] transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Search & Filters */}
      {documents.length > 0 && (
        <section aria-label="Document filters" className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'दस्तावेज़ के नाम से खोजें...'
                    : 'Search by document name...'
                }
                aria-label="Search by document name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0B162C]"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as DocumentCategory | 'all')
                }
                aria-label="Filter by category"
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0B162C] focus:outline-none focus:border-[#0B162C]"
              >
                <option value="all">
                  {language === 'hi' ? 'सभी श्रेणियाँ' : 'All Categories'}
                </option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as DocumentStatus | 'all')
                }
                aria-label="Filter by processing status"
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0B162C] focus:outline-none focus:border-[#0B162C]"
              >
                <option value="all">
                  {language === 'hi' ? 'सभी स्थितियाँ' : 'All Statuses'}
                </option>
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_BADGE[st].label[language]}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'फ़िल्टर साफ़ करें' : 'Clear Filters'}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Document List / Empty State */}
      {documents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF2F7] text-[#0B162C] flex items-center justify-center mx-auto">
            <FileText className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-semibold text-[#0B162C]">
              {language === 'hi'
                ? 'अभी तक कोई दस्तावेज़ अपलोड नहीं किया गया है'
                : 'No documents uploaded yet'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'अपनी ज्ञान लाइब्रेरी बनाने के लिए आधिकारिक PDF अपलोड करें।'
                : 'Upload official PDFs to build your knowledge library.'}
            </p>
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B162C] hover:bg-[#132240] text-white text-sm font-semibold transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{language === 'hi' ? 'PDF अपलोड करें' : 'Upload PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onRestoreDemoDocuments}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {language === 'hi' ? 'डेमो दस्तावेज़ पुनर्स्थापित करें' : 'Restore demo documents'}
              </span>
            </button>
          </div>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#0B162C]">
            {language === 'hi'
              ? 'आपकी खोज से मेल खाने वाला कोई दस्तावेज़ नहीं मिला'
              : 'No matching documents found'}
          </p>
          <p className="text-sm text-slate-600">
            {language === 'hi'
              ? 'कृपया खोज शब्द बदलें या सभी फ़िल्टर साफ़ करें।'
              : 'Try adjusting your search query, status filter, or category filter.'}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-1 px-4 py-2 rounded-lg bg-[#0B162C] text-white text-xs font-semibold"
          >
            {language === 'hi' ? 'फ़िल्टर साफ़ करें' : 'Clear Filters'}
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-5">
                      {language === 'hi' ? 'दस्तावेज़ का नाम' : 'Document Name'}
                    </th>
                    <th className="py-3.5 px-4">
                      {language === 'hi' ? 'श्रेणी' : 'Category'}
                    </th>
                    <th className="py-3.5 px-4">
                      {language === 'hi' ? 'आकार' : 'Size'}
                    </th>
                    <th className="py-3.5 px-4">
                      {language === 'hi' ? 'अपलोड तिथि' : 'Upload Date'}
                    </th>
                    <th className="py-3.5 px-4">
                      {language === 'hi' ? 'स्थिति' : 'Status'}
                    </th>
                    <th className="py-3.5 px-5 text-right">
                      {language === 'hi' ? 'कार्रवाई' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredDocuments.map((doc) => (
                    <tr
                      key={doc.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 max-w-[300px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#0B162C] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-mono text-[13px] font-medium text-[#0B162C] truncate">
                              {doc.filename}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {doc.title}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {doc.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {doc.sizeLabel}
                      </td>
                      <td className="py-3.5 px-4 text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {doc.uploadedAt}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {renderStatusBadge(doc.status)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedDocForDetails(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-[#0B162C] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
                          </button>

                          {doc.status === 'Failed' ? (
                            <button
                              type="button"
                              onClick={() => onRetryProcessing(doc.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-[#B95214] transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{language === 'hi' ? 'पुनः प्रयास' : 'Retry'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAskAboutDocument(doc)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B162C] hover:bg-[#132240] text-white text-xs font-semibold transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>{language === 'hi' ? 'पूछें' : 'Ask AI'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setDocPendingDelete(doc)}
                            aria-label={`Delete ${doc.filename}`}
                            title={language === 'hi' ? 'दस्तावेज़ हटाएँ' : 'Delete Document'}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards View (320px+) */}
          <div className="md:hidden space-y-3">
            {filteredDocuments.map((doc) => (
              <article
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3.5"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#0B162C] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-mono text-[13px] font-semibold text-[#0B162C] break-all leading-snug">
                      {doc.filename}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                      {doc.title}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="text-xs text-slate-500 tabular-nums">
                    <span>{doc.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono">{doc.sizeLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{doc.uploadedAt}</span>
                  </div>
                  {renderStatusBadge(doc.status)}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDocForDetails(doc)}
                    className="flex-1 min-w-[110px] min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B162C]"
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>{language === 'hi' ? 'विवरण' : 'View Details'}</span>
                  </button>

                  {doc.status === 'Failed' ? (
                    <button
                      type="button"
                      onClick={() => onRetryProcessing(doc.id)}
                      className="flex-1 min-w-[90px] min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#B95214]"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>{language === 'hi' ? 'पुनः प्रयास' : 'Retry'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAskAboutDocument(doc)}
                      className="flex-1 min-w-[90px] min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B162C] text-white text-xs font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>{language === 'hi' ? 'पूछें' : 'Ask AI'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setDocPendingDelete(doc)}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50/50 text-xs font-semibold text-red-700"
                    aria-label={`Delete ${doc.filename}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{language === 'hi' ? 'हटाएँ' : 'Delete'}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Details / Preview Modal */}
      <DocumentDetailsModal
        document={selectedDocForDetails}
        language={language}
        onClose={() => setSelectedDocForDetails(null)}
        onAskAboutDocument={onAskAboutDocument}
        onRetryProcessing={(docId) => {
          onRetryProcessing(docId);
          setSelectedDocForDetails(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        document={docPendingDelete}
        language={language}
        onCancel={() => setDocPendingDelete(null)}
        onConfirmDelete={(docId) => {
          onDeleteDocument(docId);
          setDocPendingDelete(null);
        }}
      />
    </div>
  );
};
