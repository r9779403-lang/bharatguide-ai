import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Paperclip,
  Plus,
  Send,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { POPULAR_QUESTIONS, UI_COPY } from '../data/mockData';
import {
  ChatMessage,
  DemoDocument,
  FeedbackState,
  Language,
  SourceCitation,
} from '../types/bharatguide';

interface ChatAssistantProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  messages: ChatMessage[];
  isLoading: boolean;
  attachedDocument: DemoDocument | null;
  onAttachDocument: (doc: DemoDocument | null) => void;
  onUploadPdfFile: (file: File) => DemoDocument;
  onSendMessage: (query: string, promptKey?: string) => void;
  onNewChat: () => void;
  onViewSource: (citation: SourceCitation) => void;
  onSetFeedback: (messageId: string, feedback: FeedbackState) => void;
  onToggleSaveAnswer: (messageId: string) => void;
}

function buildPlainTextAnswer(msg: ChatMessage): string {
  const parts = [msg.content];
  if (msg.structuredBlocks) {
    for (const block of msg.structuredBlocks) {
      if (block.heading) parts.push(`\n${block.heading}`);
      if (block.paragraphs) parts.push(...block.paragraphs);
      if (block.bullets) parts.push(...block.bullets.map((b) => `• ${b}`));
    }
  }
  return parts.join('\n');
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  language,
  onChangeLanguage,
  messages,
  isLoading,
  attachedDocument,
  onAttachDocument,
  onUploadPdfFile,
  onSendMessage,
  onNewChat,
  onViewSource,
  onSetFeedback,
  onToggleSaveAnswer,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed && !attachedDocument) return;
    const effectiveQuery =
      trimmed ||
      (language === 'hi'
        ? `${attachedDocument?.filename} के मुख्य बिंदु और पात्रता नियम समझाएँ।`
        : `Explain the key rules and document checklist in ${attachedDocument?.filename}.`);
    onSendMessage(effectiveQuery);
    setInputValue('');
    setUploadError(null);
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(buildPlainTextAnswer(msg));
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 2000);
    } catch {
      // Clipboard fallback not needed in standard browser context
    }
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
    onAttachDocument(newDoc);
    e.target.value = '';
  };

  return (
    <div className="max-w-[980px] mx-auto px-4 sm:px-8 py-6 flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Chat Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h1 className="font-display text-lg font-semibold text-[#0B162C]">
            {language === 'hi' ? 'BharatGuide AI सहायक' : 'BharatGuide AI Assistant'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {UI_COPY.demoBannerNote[language]}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Chat response language"
            className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 border border-slate-200"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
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
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#0B162C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{UI_COPY.newChatButton[language]}</span>
          </button>
        </div>
      </div>

      {/* Messages Viewport */}
      <div className="flex-1 py-6 space-y-6">
        {messages.length === 0 && !isLoading && (
          <div className="py-8 sm:py-10 max-w-2xl mx-auto">
            <h2 className="font-display text-2xl font-semibold text-[#0B162C] text-balance">
              {language === 'hi'
                ? 'आज आप किस जानकारी को सरल भाषा में समझना चाहते हैं?'
                : 'What would you like simplified today?'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {language === 'hi'
                ? 'नीचे दिए गए किसी भी डेमो प्रश्न पर क्लिक करें या अपना स्वयं का प्रश्न और PDF दस्तावेज़ जोड़ें।'
                : 'Select one of the demo questions below or ask about scholarships, schemes, admissions, or an uploaded PDF.'}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {POPULAR_QUESTIONS.map((pq) => (
                <button
                  key={pq.id}
                  type="button"
                  onClick={() => onSendMessage(pq.question[language], pq.promptKey)}
                  className="text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-[#2E6F5E]/50 hover:bg-[#F3F8F6]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                >
                  <span className="block text-xs text-slate-500 mb-1">
                    {pq.category[language]}
                  </span>
                  <span className="text-sm font-medium text-[#0B162C] leading-snug">
                    {pq.question[language]}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  onSendMessage(
                    language === 'hi'
                      ? 'कल का शेयर बाजार पूर्वानुमान क्या है? (कोई सत्यापित स्रोत नहीं डेमो)'
                      : 'What is the latest stock market forecast? (No verified source demo)',
                    'no_source'
                  )
                }
                className="sm:col-span-2 text-left p-4 rounded-xl bg-[#FDF4EE]/60 border border-[#D96B27]/25 hover:border-[#D96B27]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
              >
                <span className="block text-xs text-[#B95214] font-medium mb-1">
                  {language === 'hi'
                    ? 'अतिरिक्त डेमो स्थिति · सत्यापित स्रोत न मिलने पर प्रतिक्रिया'
                    : 'Demo Fallback State · Unverified Topic'}
                </span>
                <span className="text-sm font-medium text-[#0B162C] leading-snug">
                  {language === 'hi'
                    ? 'शेयर बाजार पूर्वानुमान पूछकर "कोई सत्यापित स्रोत नहीं मिला" स्थिति देखें'
                    : 'Try asking an out-of-scope question to preview the "No verified source found" state'}
                </span>
              </button>
            </div>
          </div>
        )}

        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-2xl bg-[#0B162C] text-white rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-xs">
                  {msg.attachedDocumentName && (
                    <div className="mb-2 pb-2 border-b border-white/15 flex items-center gap-2 text-xs text-slate-300">
                      <FileText className="w-3.5 h-3.5 text-[#E57A35] shrink-0" />
                      <span className="truncate">{msg.attachedDocumentName}</span>
                    </div>
                  )}
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                  <div className="mt-1.5 text-[11px] text-slate-400 text-right tabular-nums">
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          }

          const hasCitations = Boolean(msg.citations && msg.citations.length > 0);
          const showNoSource = Boolean(msg.noVerifiedSource) || !hasCitations;

          return (
            <article
              key={msg.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5"
            >
              {/* AI Header */}
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                <span className="font-display font-semibold text-[#0B162C]">
                  BharatGuide AI
                </span>
                <span className="tabular-nums">
                  {language === 'hi' ? 'डेमो उत्तर' : 'Demo Response'} · {msg.timestamp}
                </span>
              </div>

              {/* Main Answer Body */}
              <div className="space-y-4 text-[15px] text-[#0F172A] leading-relaxed">
                <p>{msg.content}</p>

                {msg.structuredBlocks?.map((block, bIdx) => (
                  <div key={bIdx} className="space-y-2 pt-1">
                    {block.heading && (
                      <h3 className="font-display text-[15px] font-semibold text-[#0B162C]">
                        {block.heading}
                      </h3>
                    )}
                    {block.paragraphs?.map((para, pIdx) => (
                      <p key={pIdx} className="text-slate-700 leading-relaxed">
                        {para}
                      </p>
                    ))}
                    {block.bullets && (
                      <ul className="space-y-1.5 pl-4 list-disc text-slate-700">
                        {block.bullets.map((bullet, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {/* Source Citation Cards OR Clear "No verified source found" Demo State */}
              {hasCitations ? (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <p className="text-xs font-semibold text-slate-500">
                    {language === 'hi' ? 'संदर्भ और स्रोत' : 'Sources & Citations'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {msg.citations?.map((cit) => (
                      <div
                        key={cit.id}
                        className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                            <span>{cit.sourceType}</span>
                            {cit.pageNumber ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums text-[#24594B] font-medium">
                                  {language === 'hi' ? `पृष्ठ ${cit.pageNumber}` : `Page ${cit.pageNumber}`}
                                </span>
                              </>
                            ) : null}
                          </div>
                          <h4 className="text-[13px] font-semibold text-[#0B162C] leading-snug line-clamp-2">
                            {cit.documentTitle}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600 truncate">
                            {cit.sectionHeading}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onViewSource(cit)}
                          className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#2E6F5E] text-xs font-semibold text-[#0B162C] hover:text-[#2E6F5E] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                        >
                          <span>{language === 'hi' ? 'स्रोत देखें' : 'View Source'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                showNoSource && (
                  <div className="pt-4 border-t border-slate-100">
                    <div
                      role="status"
                      className="rounded-xl bg-[#FDF4EE] border border-[#D96B27]/25 p-4 flex items-start gap-3"
                    >
                      <AlertCircle className="w-4 h-4 text-[#B95214] mt-0.5 shrink-0" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#0B162C]">
                          {language === 'hi'
                            ? 'कोई सत्यापित स्रोत नहीं मिला (डेमो स्थिति)'
                            : 'No verified source found'}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {language === 'hi'
                            ? 'इस विषय के लिए डेमो ज्ञान भंडार में कोई प्रमाणित परिपत्र या PDF अनुच्छेद उपलब्ध नहीं है। कृपया विषय बदलें या संबंधित PDF अपलोड करें।'
                            : 'No matching official handbook or uploaded PDF excerpt was found for this query in demo mode. Try uploading a PDF or asking about scholarships, schemes, or education guides.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* Action & Feedback Bar */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-[#0B162C] hover:bg-slate-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2E6F5E]" />
                        <span className="text-[#2E6F5E]">
                          {language === 'hi' ? 'कॉपी हो गया' : 'Copied'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{language === 'hi' ? 'उत्तर कॉपी करें' : 'Copy Answer'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSaveAnswer(msg.id)}
                    aria-pressed={Boolean(msg.isSaved)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                      msg.isSaved
                        ? 'bg-[#E8F2EE] text-[#24594B]'
                        : 'text-slate-600 hover:text-[#0B162C] hover:bg-slate-100'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>
                      {msg.isSaved
                        ? language === 'hi'
                          ? 'सहेजा गया'
                          : 'Saved'
                        : language === 'hi'
                        ? 'उत्तर सहेजें'
                        : 'Save answer'}
                    </span>
                  </button>
                </div>

                {/* Helpful / Not Helpful Feedback */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400 mr-1">
                    {language === 'hi' ? 'उपयोगी?' : 'Helpful?'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onSetFeedback(
                        msg.id,
                        msg.feedback === 'helpful' ? null : 'helpful'
                      )
                    }
                    aria-label="Mark answer as helpful"
                    aria-pressed={msg.feedback === 'helpful'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                      msg.feedback === 'helpful'
                        ? 'bg-[#E8F2EE] text-[#24594B]'
                        : 'text-slate-500 hover:text-[#0B162C] hover:bg-slate-100'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {language === 'hi' ? 'हाँ' : 'Helpful'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSetFeedback(
                        msg.id,
                        msg.feedback === 'not_helpful' ? null : 'not_helpful'
                      )
                    }
                    aria-label="Mark answer as not helpful"
                    aria-pressed={msg.feedback === 'not_helpful'}
                    className={`p-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                      msg.feedback === 'not_helpful'
                        ? 'bg-[#FDF4EE] text-[#B95214]'
                        : 'text-slate-500 hover:text-[#0B162C] hover:bg-slate-100'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#24594B]">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>
                {language === 'hi'
                  ? 'डेमो स्रोतों की जांच की जा रही है और उत्तर तैयार हो रहा है...'
                  : 'Checking demo sources and generating response...'}
              </span>
            </div>
            <div className="space-y-2.5 animate-pulse">
              <div className="h-3.5 bg-slate-200 rounded w-3/4" />
              <div className="h-3.5 bg-slate-200 rounded w-5/6" />
              <div className="h-3.5 bg-slate-100 rounded w-1/2" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Sticky Bottom Chat Composer */}
      <div className="sticky bottom-0 pt-3 pb-2 bg-[#F8FAFC]/95 backdrop-blur-sm">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm focus-within:border-[#0B162C] focus-within:ring-2 focus-within:ring-[#0B162C]/10 p-3"
        >
          {uploadError && (
            <p className="mb-2 text-xs text-red-600" role="alert">
              {uploadError}
            </p>
          )}

          {attachedDocument && (
            <div className="mb-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#F3F8F6] border border-[#2E6F5E]/20 text-xs text-[#24594B]">
              <span className="flex items-center gap-2 truncate font-medium">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{attachedDocument.filename}</span>
              </span>
              <button
                type="button"
                onClick={() => onAttachDocument(null)}
                aria-label="Remove attached document"
                className="p-0.5 rounded hover:bg-[#2E6F5E]/15"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload PDF document"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={UI_COPY.uploadPdfButton[language]}
              aria-label={UI_COPY.uploadPdfButton[language]}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-[#0B162C] hover:bg-slate-50 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <textarea
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={UI_COPY.searchPlaceholder[language]}
              aria-label={UI_COPY.searchPlaceholder[language]}
              className="flex-1 resize-none bg-transparent py-2 px-1 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none max-h-36"
            />

            <button
              type="submit"
              disabled={isLoading || (!inputValue.trim() && !attachedDocument)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B162C] hover:bg-[#132240] disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">
                {language === 'hi' ? 'भेजें' : 'Send'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
