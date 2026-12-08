export type Language = 'en' | 'hi';

export type NavSection =
  | 'home'
  | 'assistant'
  | 'scholarships'
  | 'schemes'
  | 'education'
  | 'documents'
  | 'saved'
  | 'settings';

export type FeedbackState = 'helpful' | 'not_helpful' | null;

export interface SourceCitation {
  id: string;
  documentTitle: string;
  sectionHeading: string;
  pageNumber?: number | null;
  excerpt: string;
  sourceType: 'Demo Official Guide' | 'Uploaded Demo PDF' | 'Sample Circular';
  lastUpdated: string;
}

export interface ChatResponseBlock {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structuredBlocks?: ChatResponseBlock[];
  timestamp: string;
  language: Language;
  attachedDocumentName?: string;
  citations?: SourceCitation[];
  noVerifiedSource?: boolean;
  feedback?: FeedbackState;
  isSaved?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
  pinnedDocumentId?: string;
}

export interface QuickAccessCardItem {
  id: string;
  targetSection: NavSection;
  iconKey: 'scholarship' | 'scheme' | 'education' | 'document';
  title: Record<Language, string>;
  description: Record<Language, string>;
  actionLabel: Record<Language, string>;
  accentTone: 'navy' | 'sage' | 'saffron' | 'slate';
}

export interface PopularQuestionItem {
  id: string;
  question: Record<Language, string>;
  category: Record<Language, string>;
  promptKey: string;
}

export interface RecentActivityItem {
  id: string;
  question: Record<Language, string>;
  category: Record<Language, string>;
  timeAgo: Record<Language, string>;
  languageLabel: string;
  promptKey: string;
}

export interface DemoCatalogItem {
  id: string;
  category: string;
  filterKey: string;
  title: Record<Language, string>;
  provider: Record<Language, string>;
  summary: Record<Language, string>;
  keyEligibility: Record<Language, string>;
  timelineLabel: Record<Language, string>;
  sampleQuestion: Record<Language, string>;
  isDemo: true;
}

export type DocumentStatus = 'Uploaded' | 'Processing' | 'Ready' | 'Failed';

export type DocumentCategory =
  | 'Scholarships'
  | 'Government Schemes'
  | 'Education'
  | 'Admissions'
  | 'Other';

export interface DemoDocument {
  id: string;
  filename: string;
  title: string;
  pageCount: number;
  sizeLabel: string;
  sizeBytes?: number;
  uploadedAt: string;
  category: DocumentCategory;
  status: DocumentStatus;
  uploadProgress?: number;
  isUserUploaded?: boolean;
  objectUrl?: string;
  sampleExcerpt: string;
}

export interface SavedAnswerItem {
  id: string;
  question: string;
  answerSummary: string;
  structuredBlocks?: ChatResponseBlock[];
  citations: SourceCitation[];
  savedAt: string;
  language: Language;
}

export interface UserPreferences {
  language: Language;
  explanationStyle: 'simple' | 'detailed';
  showDemoNotices: boolean;
}
