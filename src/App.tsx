import { useEffect, useState } from 'react';
import { CatalogView } from './components/CatalogView';
import { ChatAssistant } from './components/ChatAssistant';
import { DocumentsView } from './components/DocumentsView';
import { HomeDashboard } from './components/HomeDashboard';
import { SavedAnswersView } from './components/SavedAnswersView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SourceModal } from './components/SourceModal';
import { TopBar } from './components/TopBar';
import {
  DEMO_EDUCATION_GUIDES,
  DEMO_SCHEMES,
  DEMO_SCHOLARSHIPS,
  INITIAL_DEMO_DOCUMENTS,
  INITIAL_RECENT_ACTIVITY,
  INITIAL_SAVED_ANSWERS,
} from './data/mockData';
import { queryBharatGuideAssistant } from './services/mockRagService';
import {
  ChatMessage,
  DemoCatalogItem,
  DemoDocument,
  DocumentCategory,
  FeedbackState,
  Language,
  NavSection,
  RecentActivityItem,
  SavedAnswerItem,
  SourceCitation,
  UserPreferences,
} from './types/bharatguide';

const DOCS_STORAGE_KEY = 'bharatguide_demo_documents_v1';
const API_BASE = (import.meta.env.VITE_API_BASE || 'https://bharatguide-ai-api.onrender.com').replace(/\\/$/, '');

function loadStoredDocuments(): DemoDocument[] {
  try {
    const raw = localStorage.getItem(DOCS_STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_DOCUMENTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_DEMO_DOCUMENTS;
  } catch {
    return INITIAL_DEMO_DOCUMENTS;
  }
}

function formatCurrentDate(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [preferences, setPreferences] = useState<UserPreferences>({
    language: 'en',
    explanationStyle: 'simple',
    showDemoNotices: true,
  });

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [attachedDocument, setAttachedDocument] = useState<DemoDocument | null>(null);
  const [activeCitation, setActiveCitation] = useState<SourceCitation | null>(null);

  const [documents, setDocuments] = useState<DemoDocument[]>(() =>
    loadStoredDocuments()
  );
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>(
    INITIAL_RECENT_ACTIVITY
  );
  const [savedAnswers, setSavedAnswers] = useState<SavedAnswerItem[]>(
    INITIAL_SAVED_ANSWERS
  );

  const language: Language = preferences.language;

  useEffect(() => {
    try {
      const serializable = documents.map(({ objectUrl: _ignored, ...rest }) => rest);
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [documents]);

  const simulateDocumentProcessing = (docId: string) => {
    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, status: 'Processing', uploadProgress: 68 } : d
        )
      );
    }, 550);

    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, status: 'Ready', uploadProgress: 100 } : d
        )
      );
    }, 1550);
  };

  const handleUploadPdfFiles = (
    files: File[],
    category: DocumentCategory = 'Education'
  ) => {
    const added: DemoDocument[] = [];
    const duplicates: string[] = [];
    const invalid: string[] = [];

    const existingNames = new Set(documents.map((d) => d.filename.toLowerCase()));

    for (const file of files) {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        invalid.push(file.name);
        continue;
      }

      if (existingNames.has(file.name.toLowerCase())) {
        duplicates.push(file.name);
        continue;
      }

      existingNames.add(file.name.toLowerCase());
      const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      const docId = `doc-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const objectUrl = URL.createObjectURL(file);

      const newDoc: DemoDocument = {
        id: docId,
        filename: file.name,
        title: cleanTitle || file.name,
        pageCount: Math.max(2, Math.min(28, Math.round(file.size / 42000) || 6)),
        sizeLabel: formatFileSize(file.size),
        sizeBytes: file.size,
        uploadedAt: formatCurrentDate(),
        category,
        status: 'Uploaded',
        uploadProgress: 25,
        isUserUploaded: true,
        objectUrl,
        sampleExcerpt:
          language === 'hi'
            ? `डेमो पूर्वावलोकन ("${file.name}"): जब यह UI बैकएंड RAG पाइपलाइन से जुड़ेगा, तब इस पैनल में आपकी PDF का निकाला गया अनुच्छेद दिखेगा।`
            : `Demo Preview ("${file.name}"): Local file metadata is stored in your browser. Connect a RAG backend to extract and index full PDF text.`,
      };

      added.push(newDoc);
    }

    if (added.length > 0) {
      setDocuments((prev) => [...added, ...prev]);
      added.forEach((doc) => {
        const file = files.find((candidate) => candidate.name === doc.filename);
        if (!file) return;
        void (async () => {
          try {
            const body = new FormData();
            body.append('file', file);
            const response = await fetch(`${API_BASE}/api/rag/upload`, { method: 'POST', credentials: 'include', body });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(payload.error || 'PDF upload failed.');
            setDocuments((prev) => prev.map((item) => item.id === doc.id ? { ...item, status: 'Processing', uploadProgress: 65 } : item));
            for (let attempt = 0; attempt < 45; attempt++) {
              await new Promise((resolve) => setTimeout(resolve, 2000));
              const statusResponse = await fetch(`${API_BASE}/api/rag/documents`, { credentials: 'include' });
              const statusPayload = await statusResponse.json().catch(() => ({}));
              if (!statusResponse.ok) throw new Error(statusPayload.error || 'Could not check indexing status.');
              const remote = statusPayload.documents?.find((item: { filename: string; status: string }) => item.filename === doc.filename);
              if (remote?.status === 'completed') {
                setDocuments((prev) => prev.map((item) => item.id === doc.id ? { ...item, status: 'Ready', uploadProgress: 100 } : item));
                return;
              }
              if (remote?.status === 'failed') throw new Error('OpenAI indexing failed for this PDF.');
            }
            throw new Error('Indexing is taking longer than expected. Refresh and check again.');
          } catch (error) {
            console.error('RAG PDF upload failed:', error);
            setDocuments((prev) => prev.map((item) => item.id === doc.id ? { ...item, status: 'Failed', uploadProgress: 0, sampleExcerpt: error instanceof Error ? error.message : 'PDF upload failed.' } : item));
          }
        })();
      });
    }

    return { added, duplicates, invalid };
  };

  const handleUploadPdfFile = (file: File): DemoDocument => {
    const existing = documents.find(
      (d) => d.filename.toLowerCase() === file.name.toLowerCase()
    );
    if (existing) return existing;
    const { added } = handleUploadPdfFiles([file], 'Education');
    return added[0] || documents[0];
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => {
      const target = prev.find((d) => d.id === docId);
      if (target?.objectUrl) {
        URL.revokeObjectURL(target.objectUrl);
      }
      return prev.filter((d) => d.id !== docId);
    });
    setAttachedDocument((prev) => (prev?.id === docId ? null : prev));
  };

  const handleRetryProcessing = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId ? { ...d, status: 'Processing', uploadProgress: 50 } : d
      )
    );
    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, status: 'Ready', uploadProgress: 100 } : d
        )
      );
    }, 1100);
  };

  const handleRestoreDemoDocuments = () => {
    setDocuments(INITIAL_DEMO_DOCUMENTS);
  };

  const handleSendMessage = async (
    query: string,
    promptKey?: string,
    docOverride?: DemoDocument | null
  ) => {
    const docForQuery = docOverride !== undefined ? docOverride : attachedDocument;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: formatCurrentTime(),
      language,
      attachedDocumentName: docForQuery?.filename,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    // Prepend to recent activity
    const newActivity: RecentActivityItem = {
      id: `act-${Date.now()}`,
      promptKey: promptKey || 'college_scholarships',
      question: {
        en: query,
        hi: query,
      },
      category: {
        en: docForQuery ? 'Uploaded PDF' : 'AI Assistant',
        hi: docForQuery ? 'अपलोड की गई PDF' : 'AI सहायक',
      },
      timeAgo: {
        en: 'Just now',
        hi: 'अभी',
      },
      languageLabel: language === 'hi' ? 'हिं' : 'EN',
    };
    setRecentActivity((prev) => [newActivity, ...prev.slice(0, 4)]);

    try {
      const response = await fetch(`${API_BASE}/api/rag/chat`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, language }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'RAG service request failed.');
      const ragReply = {
        content: payload.content || 'No answer was returned.',
        structuredBlocks: [],
        citations: (payload.citations || []).map((citation: { fileId: string; filename: string; quote: string; pageNumber: number | null }, index: number) => ({
          id: `${citation.fileId}-${index}`,
          documentTitle: citation.filename,
          sectionHeading: 'Retrieved PDF passage',
          pageNumber: citation.pageNumber || 1,
          excerpt: citation.quote || 'Source passage retrieved from the uploaded PDF.',
          sourceType: 'Uploaded Demo PDF' as const,
          lastUpdated: 'Indexed source',
        })),
        noVerifiedSource: Boolean(payload.noVerifiedSource),
      };

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: ragReply.content,
        structuredBlocks: ragReply.structuredBlocks,
        citations: ragReply.citations,
        noVerifiedSource: ragReply.noVerifiedSource,
        timestamp: formatCurrentTime(),
        language,
        feedback: null,
        isSaved: false,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      const assistantMsg: ChatMessage = {
        id: `ai-error-${Date.now()}`,
        role: 'assistant',
        content: error instanceof Error ? error.message : 'Unable to reach BharatGuide RAG service.',
        timestamp: formatCurrentTime(),
        language,
        citations: [],
        noVerifiedSource: true,
        feedback: null,
        isSaved: false,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleAskFromHome = (
    query: string,
    promptKey?: string,
    doc?: DemoDocument | null
  ) => {
    if (doc) {
      setAttachedDocument(doc);
    }
    setActiveSection('assistant');
    void handleSendMessage(query, promptKey, doc);
  };

  const handleNewChat = () => {
    setMessages([]);
    setAttachedDocument(null);
    setActiveSection('assistant');
  };

  const handleSetFeedback = (messageId: string, feedback: FeedbackState) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, feedback } : m))
    );
  };

  const handleToggleSaveAnswer = (messageId: string) => {
    const targetIndex = messages.findIndex((m) => m.id === messageId);
    if (targetIndex === -1) return;
    const targetMsg = messages[targetIndex];
    const nextSaved = !targetMsg.isSaved;

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isSaved: nextSaved } : m))
    );

    if (nextSaved) {
      const previousUserMsg = [...messages.slice(0, targetIndex)]
        .reverse()
        .find((m) => m.role === 'user');
      const savedEntry: SavedAnswerItem = {
        id: `saved-${messageId}`,
        question:
          previousUserMsg?.content ||
          (language === 'hi' ? 'सहेजा गया मार्गदर्शन' : 'Saved BharatGuide Response'),
        answerSummary: targetMsg.content,
        structuredBlocks: targetMsg.structuredBlocks,
        citations: targetMsg.citations || [],
        savedAt: language === 'hi' ? 'अभी सहेजा गया' : 'Saved just now',
        language: targetMsg.language,
      };
      setSavedAnswers((prev) => [
        savedEntry,
        ...prev.filter((item) => item.id !== savedEntry.id),
      ]);
    } else {
      setSavedAnswers((prev) =>
        prev.filter((item) => item.id !== `saved-${messageId}`)
      );
    }
  };

  const handleAskAboutCatalogItem = (item: DemoCatalogItem) => {
    setActiveSection('assistant');
    void handleSendMessage(item.sampleQuestion[language]);
  };

  const handleAskAboutDocument = (doc: DemoDocument) => {
    setAttachedDocument(doc);
    setActiveSection('assistant');
    const prompt =
      language === 'hi'
        ? `"${doc.filename}" के मुख्य नियम और आवश्यक दस्तावेज़ बताएँ।`
        : `Summarize the key rules and required documents from "${doc.filename}".`;
    void handleSendMessage(prompt, undefined, doc);
  };

  const navigateToSection = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMainContent = () => {
    switch (activeSection) {
      case 'home':
        return (
          <HomeDashboard
            language={language}
            recentActivity={recentActivity}
            onAskQuestion={handleAskFromHome}
            onNavigate={navigateToSection}
            onUploadPdfFile={handleUploadPdfFile}
          />
        );

      case 'assistant':
        return (
          <ChatAssistant
            language={language}
            onChangeLanguage={(lang) =>
              setPreferences((prev) => ({ ...prev, language: lang }))
            }
            messages={messages}
            isLoading={isChatLoading}
            attachedDocument={attachedDocument}
            onAttachDocument={setAttachedDocument}
            onUploadPdfFile={handleUploadPdfFile}
            onSendMessage={(q, key) => void handleSendMessage(q, key)}
            onNewChat={handleNewChat}
            onViewSource={setActiveCitation}
            onSetFeedback={handleSetFeedback}
            onToggleSaveAnswer={handleToggleSaveAnswer}
          />
        );

      case 'scholarships':
        return (
          <CatalogView
            title={language === 'hi' ? 'छात्रवृत्तियाँ (डेमो)' : 'Scholarships (Demo)'}
            subtitle={
              language === 'hi'
                ? 'पात्रता मानदंड और आवेदन चेकलिस्ट को समझने के लिए नमूना छात्रवृत्ति प्रविष्टियाँ।'
                : 'Sample student aid programs demonstrating how BharatGuide AI simplifies eligibility and checklists.'
            }
            items={DEMO_SCHOLARSHIPS}
            language={language}
            filterOptions={[
              { key: 'all', label: { en: 'All', hi: 'सभी' } },
              { key: 'undergraduate', label: { en: 'Undergraduate', hi: 'स्नातक' } },
              { key: 'postgraduate', label: { en: 'Postgraduate', hi: 'स्नातकोत्तर' } },
              { key: 'need-based', label: { en: 'Need-Based', hi: 'आवश्यकता-आधारित' } },
            ]}
            onAskAboutItem={handleAskAboutCatalogItem}
          />
        );

      case 'schemes':
        return (
          <CatalogView
            title={
              language === 'hi' ? 'सरकारी योजनाएँ (डेमो)' : 'Government Schemes (Demo)'
            }
            subtitle={
              language === 'hi'
                ? 'सरकारी परिपत्रों को सरल हिंदी और अंग्रेज़ी में समझने के लिए उदाहरण योजना प्रविष्टियाँ।'
                : 'Illustrative civic and skill-support scheme guides translated into plain, actionable language.'
            }
            items={DEMO_SCHEMES}
            language={language}
            filterOptions={[
              { key: 'all', label: { en: 'All', hi: 'सभी' } },
              { key: 'education', label: { en: 'Youth & Skills', hi: 'युवा और कौशल' } },
              { key: 'welfare', label: { en: 'Citizen Welfare', hi: 'जन कल्याण' } },
              { key: 'livelihood', label: { en: 'Startups & Credit', hi: 'स्टार्टअप' } },
            ]}
            onAskAboutItem={handleAskAboutCatalogItem}
          />
        );

      case 'education':
        return (
          <CatalogView
            title={language === 'hi' ? 'शिक्षा मार्गदर्शिका (डेमो)' : 'Education Guide (Demo)'}
            subtitle={
              language === 'hi'
                ? 'काउंसलिंग चरण, डिजिलॉकर सत्यापन और बोनाफाइड प्रमाणपत्र से जुड़ी नमूना मार्गदर्शिकाएँ।'
                : 'Sample admissions timelines, DigiLocker verification standards, and campus documentation checklists.'
            }
            items={DEMO_EDUCATION_GUIDES}
            language={language}
            filterOptions={[
              { key: 'all', label: { en: 'All', hi: 'सभी' } },
              { key: 'admissions', label: { en: 'Admissions', hi: 'प्रवेश' } },
              { key: 'verification', label: { en: 'Verification', hi: 'सत्यापन' } },
            ]}
            onAskAboutItem={handleAskAboutCatalogItem}
          />
        );

      case 'documents':
        return (
          <DocumentsView
            language={language}
            documents={documents}
            onUploadPdfFiles={handleUploadPdfFiles}
            onAskAboutDocument={handleAskAboutDocument}
            onDeleteDocument={handleDeleteDocument}
            onRetryProcessing={handleRetryProcessing}
            onRestoreDemoDocuments={handleRestoreDemoDocuments}
          />
        );

      case 'saved':
        return (
          <SavedAnswersView
            language={language}
            savedAnswers={savedAnswers}
            onRemoveSaved={(id) =>
              setSavedAnswers((prev) => prev.filter((item) => item.id !== id))
            }
            onViewSource={setActiveCitation}
            onOpenInAssistant={(question) => handleAskFromHome(question)}
          />
        );

      case 'settings':
        return (
          <SettingsView
            preferences={preferences}
            onUpdatePreferences={(patch) =>
              setPreferences((prev) => ({ ...prev, ...patch }))
            }
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0B1220] text-[#E8EDF5]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={navigateToSection}
        language={language}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        savedCount={savedAnswers.length}
        documentCount={documents.length}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeSection={activeSection}
          language={language}
          onChangeLanguage={(lang) =>
            setPreferences((prev) => ({ ...prev, language: lang }))
          }
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectSection={navigateToSection}
          onNewChat={handleNewChat}
        />

        <main className="flex-1">{renderMainContent()}</main>
      </div>

      <SourceModal
        citation={activeCitation}
        language={language}
        onClose={() => setActiveCitation(null)}
      />
    </div>
  );
}
