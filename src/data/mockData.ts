import {
  DemoCatalogItem,
  DemoDocument,
  Language,
  NavSection,
  PopularQuestionItem,
  QuickAccessCardItem,
  RecentActivityItem,
  SavedAnswerItem,
} from '../types/bharatguide';

export const USER_PROFILE = {
  name: 'Aarav Sharma',
  role: {
    en: 'B.Tech Student · Demo Profile',
    hi: 'बी.टेक छात्र · डेमो प्रोफ़ाइल',
  },
  avatarPath: '/src/assets/images/avatar_indian_student_1796125287608.jpg',
  initials: 'AS',
};

export const NAV_LABELS: Record<NavSection, Record<Language, string>> = {
  home: { en: 'Home', hi: 'होम' },
  assistant: { en: 'AI Assistant', hi: 'AI सहायक' },
  scholarships: { en: 'Scholarships', hi: 'छात्रवृत्तियाँ' },
  schemes: { en: 'Government Schemes', hi: 'सरकारी योजनाएँ' },
  education: { en: 'Education Guide', hi: 'शिक्षा मार्गदर्शिका' },
  documents: { en: 'My Documents', hi: 'मेरे दस्तावेज़' },
  saved: { en: 'Saved Answers', hi: 'सहेजे गए उत्तर' },
  settings: { en: 'Settings', hi: 'सेटिंग्स' },
};

export const UI_COPY = {
  brandName: 'BharatGuide AI',
  tagline: {
    en: "India's information, made simple.",
    hi: 'भारत की जानकारी, अब सरल भाषा में।',
  },
  heroSubheadline: {
    en: 'Understand scholarships, government schemes and official information with AI-powered guidance grounded in trusted sources.',
    hi: 'विश्वसनीय स्रोतों पर आधारित AI मार्गदर्शन के साथ छात्रवृत्तियों, सरकारी योजनाओं और आधिकारिक जानकारी को आसानी से समझें।',
  },
  searchPlaceholder: {
    en: 'Ask about scholarships, schemes, education or official documents...',
    hi: 'छात्रवृत्तियों, योजनाओं, शिक्षा या आधिकारिक दस्तावेज़ों के बारे में पूछें...',
  },
  askButton: {
    en: 'Ask BharatGuide',
    hi: 'BharatGuide से पूछें',
  },
  uploadPdfButton: {
    en: 'Upload PDF',
    hi: 'PDF अपलोड करें',
  },
  newChatButton: {
    en: 'New Chat',
    hi: 'नई चैट',
  },
  demoBannerNote: {
    en: 'Hackathon UI Prototype · Illustrative demo data only (no live RAG backend connected)',
    hi: 'हैकथॉन UI प्रोटोटाइप · केवल उदाहरण डेमो डेटा (लाइव RAG बैकएंड जुड़ा नहीं है)',
  },
  quickAccessTitle: {
    en: 'Explore by area',
    hi: 'विषय के अनुसार देखें',
  },
  popularQuestionsTitle: {
    en: 'Popular questions',
    hi: 'लोकप्रिय प्रश्न',
  },
  trustTitle: {
    en: 'Built for clarity and verifiable guidance',
    hi: 'स्पष्टता और प्रमाणित मार्गदर्शन के लिए निर्मित',
  },
  recentActivityTitle: {
    en: 'Recent activity',
    hi: 'हाल की गतिविधि',
  },
  viewAll: {
    en: 'Open AI Assistant',
    hi: 'AI सहायक खोलें',
  },
};

export const QUICK_ACCESS_CARDS: QuickAccessCardItem[] = [
  {
    id: 'qa-scholarship',
    targetSection: 'scholarships',
    iconKey: 'scholarship',
    title: {
      en: 'Scholarship Finder',
      hi: 'छात्रवृत्ति खोजक',
    },
    description: {
      en: 'Browse sample merit and need-based support programs with clear eligibility checklists.',
      hi: 'स्पष्ट पात्रता चेकलिस्ट के साथ उदाहरण मेरिट और आवश्यकता-आधारित छात्रवृत्तियाँ देखें।',
    },
    actionLabel: {
      en: 'Explore demo scholarships',
      hi: 'डेमो छात्रवृत्तियाँ देखें',
    },
    accentTone: 'saffron',
  },
  {
    id: 'qa-scheme',
    targetSection: 'schemes',
    iconKey: 'scheme',
    title: {
      en: 'Government Scheme Guide',
      hi: 'सरकारी योजना गाइड',
    },
    description: {
      en: 'Break down complex civic and welfare circulars into plain, step-by-step explanations.',
      hi: 'जटिल नागरिक और कल्याणकारी परिपत्रों को सरल, चरण-दर-चरण भाषा में समझें।',
    },
    actionLabel: {
      en: 'Browse demo schemes',
      hi: 'डेमो योजनाएँ देखें',
    },
    accentTone: 'sage',
  },
  {
    id: 'qa-education',
    targetSection: 'education',
    iconKey: 'education',
    title: {
      en: 'Education & Admissions',
      hi: 'शिक्षा और प्रवेश',
    },
    description: {
      en: 'Review sample admission timelines, document verification norms, and fee waiver steps.',
      hi: 'प्रवेश समय-सीमा, दस्तावेज़ सत्यापन नियम और शुल्क छूट की प्रक्रिया जानें।',
    },
    actionLabel: {
      en: 'Read education guides',
      hi: 'शिक्षा गाइड पढ़ें',
    },
    accentTone: 'navy',
  },
  {
    id: 'qa-documents',
    targetSection: 'documents',
    iconKey: 'document',
    title: {
      en: 'Ask Your Documents',
      hi: 'अपने दस्तावेज़ों से पूछें',
    },
    description: {
      en: 'Upload a sample PDF circular or handbook and ask targeted questions with page citations.',
      hi: 'एक PDF परिपत्र या हैंडबुक अपलोड करें और पृष्ठ संदर्भ के साथ सटीक प्रश्न पूछें।',
    },
    actionLabel: {
      en: 'Manage PDFs',
      hi: 'PDF प्रबंधित करें',
    },
    accentTone: 'slate',
  },
];

export const POPULAR_QUESTIONS: PopularQuestionItem[] = [
  {
    id: 'pq-1',
    promptKey: 'college_scholarships',
    category: {
      en: 'Scholarships · Demo Guide',
      hi: 'छात्रवृत्ति · डेमो गाइड',
    },
    question: {
      en: 'Which scholarships are available for college students?',
      hi: 'कॉलेज के छात्रों के लिए कौन-सी छात्रवृत्तियाँ उपलब्ध हैं?',
    },
  },
  {
    id: 'pq-2',
    promptKey: 'scholarship_documents',
    category: {
      en: 'Documents · Checklist',
      hi: 'दस्तावेज़ · चेकलिस्ट',
    },
    question: {
      en: 'What documents are needed for a scholarship application?',
      hi: 'छात्रवृत्ति आवेदन के लिए कौन-से दस्तावेज़ आवश्यक होते हैं?',
    },
  },
  {
    id: 'pq-3',
    promptKey: 'scheme_hindi',
    category: {
      en: 'Schemes · Bilingual',
      hi: 'योजनाएँ · द्विभाषी',
    },
    question: {
      en: 'Explain this government scheme in simple Hindi.',
      hi: 'इस सरकारी योजना को सरल हिंदी में समझाएँ।',
    },
  },
  {
    id: 'pq-4',
    promptKey: 'eligibility_criteria',
    category: {
      en: 'Eligibility · Breakdown',
      hi: 'पात्रता · विवरण',
    },
    question: {
      en: 'How can I understand eligibility criteria?',
      hi: 'मैं पात्रता मानदंड को आसानी से कैसे समझ सकता हूँ?',
    },
  },
];

export const TRUST_PILLARS = [
  {
    id: 'trust-sources',
    title: {
      en: 'Source-backed answers',
      hi: 'स्रोत-आधारित उत्तर',
    },
    description: {
      en: 'Every AI response links directly to document titles and exact page numbers.',
      hi: 'हर AI उत्तर सीधे दस्तावेज़ के शीर्षक और सटीक पृष्ठ संख्या से जुड़ा होता है।',
    },
  },
  {
    id: 'trust-verified',
    title: {
      en: 'Verified documents',
      hi: 'सत्यापित दस्तावेज़',
    },
    description: {
      en: 'Designed to ground answers in official handbooks, circulars, and uploaded PDFs.',
      hi: 'आधिकारिक हैंडबुक, परिपत्रों और अपलोड की गई PDF फाइलों पर आधारित उत्तर।',
    },
  },
  {
    id: 'trust-bilingual',
    title: {
      en: 'Hindi and English support',
      hi: 'हिंदी और अंग्रेज़ी सहायता',
    },
    description: {
      en: 'Switch seamlessly between English and simple, everyday Hindi explanations.',
      hi: 'अंग्रेज़ी और सरल दैनिक हिंदी के बीच सहजता से भाषा बदलें।',
    },
  },
  {
    id: 'trust-transparent',
    title: {
      en: 'Transparent AI assistance',
      hi: 'पारदर्शी AI मार्गदर्शन',
    },
    description: {
      en: 'Inspect cited excerpts side-by-side before taking action on an application.',
      hi: 'आवेदन करने से पहले उद्धृत अंश को सीधे मूल दस्तावेज़ से मिलाकर देखें।',
    },
  },
];

export const INITIAL_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 'act-1',
    promptKey: 'scholarship_documents',
    question: {
      en: 'What documents are needed for a scholarship application?',
      hi: 'छात्रवृत्ति आवेदन के लिए कौन-से दस्तावेज़ आवश्यक होते हैं?',
    },
    category: {
      en: 'Documents',
      hi: 'दस्तावेज़',
    },
    timeAgo: {
      en: '12 mins ago',
      hi: '12 मिनट पहले',
    },
    languageLabel: 'EN',
  },
  {
    id: 'act-2',
    promptKey: 'scheme_hindi',
    question: {
      en: 'Explain this government scheme in simple Hindi.',
      hi: 'इस सरकारी योजना को सरल हिंदी में समझाएँ।',
    },
    category: {
      en: 'Government Schemes',
      hi: 'सरकारी योजनाएँ',
    },
    timeAgo: {
      en: '2 hours ago',
      hi: '2 घंटे पहले',
    },
    languageLabel: 'हिं',
  },
  {
    id: 'act-3',
    promptKey: 'college_scholarships',
    question: {
      en: 'Which scholarships are available for college students?',
      hi: 'कॉलेज के छात्रों के लिए कौन-सी छात्रवृत्तियाँ उपलब्ध हैं?',
    },
    category: {
      en: 'Scholarships',
      hi: 'छात्रवृत्तियाँ',
    },
    timeAgo: {
      en: 'Yesterday',
      hi: 'कल',
    },
    languageLabel: 'EN',
  },
];

export const DEMO_SCHOLARSHIPS: DemoCatalogItem[] = [
  {
    id: 'sch-demo-1',
    category: 'Scholarships',
    filterKey: 'undergraduate',
    title: {
      en: 'Demo Merit-Cum-Means Undergraduate Grant',
      hi: 'डेमो मेरिट-सह-साधन स्नातक अनुदान',
    },
    provider: {
      en: 'Sample State Higher Education Portal · Demo Entry',
      hi: 'नमूना राज्य उच्च शिक्षा पोर्टल · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Illustrative demo entry showing how tuition and hostel stipends are summarized with income limits and renewal criteria.',
      hi: 'यह उदाहरण डेमो प्रविष्टि दिखाती है कि आय सीमा और नवीनीकरण नियमों के साथ ट्यूशन और छात्रावास सहायता कैसे संक्षेपित की जाती है।',
    },
    keyEligibility: {
      en: 'Demo criteria: Enrolled in full-time UG course · Family income below sample threshold',
      hi: 'डेमो मानदंड: पूर्णकालिक स्नातक पाठ्यक्रम में नामांकित · नमूना आय सीमा से कम',
    },
    timelineLabel: {
      en: 'Sample Cycle: Aug – Oct',
      hi: 'नमूना अवधि: अगस्त – अक्टूबर',
    },
    sampleQuestion: {
      en: 'Which scholarships are available for college students?',
      hi: 'कॉलेज के छात्रों के लिए कौन-सी छात्रवृत्तियाँ उपलब्ध हैं?',
    },
    isDemo: true,
  },
  {
    id: 'sch-demo-2',
    category: 'Scholarships',
    filterKey: 'postgraduate',
    title: {
      en: 'Demo STEM & Research Fellowship Guide',
      hi: 'डेमो STEM और अनुसंधान फेलोशिप गाइड',
    },
    provider: {
      en: 'Sample Academic Innovation Board · Demo Entry',
      hi: 'नमूना शैक्षणिक नवाचार बोर्ड · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Sample breakdown of postgraduate research grants, required bonafide certificates, and bank mandate forms.',
      hi: 'स्नातकोत्तर अनुसंधान अनुदान, बोनाफाइड प्रमाणपत्र और बैंक मैंडेट फॉर्म का नमूना विवरण।',
    },
    keyEligibility: {
      en: 'Demo criteria: Master’s or Doctoral admission · Verified academic transcript',
      hi: 'डेमो मानदंड: स्नातकोत्तर या शोध प्रवेश · सत्यापित अंकतालिका',
    },
    timelineLabel: {
      en: 'Sample Cycle: Sep – Nov',
      hi: 'नमूना अवधि: सितंबर – नवंबर',
    },
    sampleQuestion: {
      en: 'What documents are needed for a scholarship application?',
      hi: 'छात्रवृत्ति आवेदन के लिए कौन-से दस्तावेज़ आवश्यक होते हैं?',
    },
    isDemo: true,
  },
  {
    id: 'sch-demo-3',
    category: 'Scholarships',
    filterKey: 'need-based',
    title: {
      en: 'Demo First-Generation Learner Support Aid',
      hi: 'डेमो प्रथम-पीढ़ी विद्यार्थी सहायता अनुदान',
    },
    provider: {
      en: 'Sample Citizen Education Trust · Demo Entry',
      hi: 'नमूना नागरिक शिक्षा ट्रस्ट · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Demonstrates step-by-step income certificate verification and institutional endorsement workflows.',
      hi: 'आय प्रमाणपत्र सत्यापन और संस्थान अनुमोदन प्रक्रिया का चरण-दर-चरण उदाहरण।',
    },
    keyEligibility: {
      en: 'Demo criteria: First-generation college enrollee · Valid domicile & income proof',
      hi: 'डेमो मानदंड: परिवार में प्रथम कॉलेज छात्र · वैध निवास और आय प्रमाण',
    },
    timelineLabel: {
      en: 'Sample Cycle: Rolling Demo',
      hi: 'नमूना अवधि: सतत डेमो',
    },
    sampleQuestion: {
      en: 'How can I understand eligibility criteria?',
      hi: 'मैं पात्रता मानदंड को आसानी से कैसे समझ सकता हूँ?',
    },
    isDemo: true,
  },
];

export const DEMO_SCHEMES: DemoCatalogItem[] = [
  {
    id: 'scm-demo-1',
    category: 'Government Schemes',
    filterKey: 'education',
    title: {
      en: 'Demo Youth Digital Skill & Apprenticeship Scheme',
      hi: 'डेमो युवा डिजिटल कौशल और प्रशिक्षुता योजना',
    },
    provider: {
      en: 'Sample Skill Development Handbook · Demo Entry',
      hi: 'नमूना कौशल विकास हैंडबुक · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Sample circular translation turning dense administrative clauses into clear training stipend and registration steps.',
      hi: 'कठिन प्रशासनिक धाराओं को सरल प्रशिक्षण भत्ता और पंजीकरण चरणों में बदलने वाला नमूना परिपत्र।',
    },
    keyEligibility: {
      en: 'Demo criteria: Age 18–25 · Diploma or graduate candidate',
      hi: 'डेमो मानदंड: आयु 18–25 वर्ष · डिप्लोमा या स्नातक अभ्यर्थी',
    },
    timelineLabel: {
      en: 'Demo Circular · 14 Pages',
      hi: 'डेमो परिपत्र · 14 पृष्ठ',
    },
    sampleQuestion: {
      en: 'Explain this government scheme in simple Hindi.',
      hi: 'इस सरकारी योजना को सरल हिंदी में समझाएँ।',
    },
    isDemo: true,
  },
  {
    id: 'scm-demo-2',
    category: 'Government Schemes',
    filterKey: 'welfare',
    title: {
      en: 'Demo Citizen Health & Family Coverage Handbook',
      hi: 'डेमो नागरिक स्वास्थ्य एवं परिवार सुरक्षा हैंडबुक',
    },
    provider: {
      en: 'Sample Public Welfare Manual · Demo Entry',
      hi: 'नमूना जन कल्याण मैनुअल · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Shows how BharatGuide AI summarizes hospital empanelment rules, family ID matching, and grievance redressal.',
      hi: 'दिखाता है कि BharatGuide AI अस्पताल सूचीकरण नियम, परिवार ID मिलान और शिकायत निवारण को कैसे सरल बनाता है।',
    },
    keyEligibility: {
      en: 'Demo criteria: Household verification via sample ration or family card',
      hi: 'डेमो मानदंड: नमूना राशन या परिवार कार्ड द्वारा सत्यापन',
    },
    timelineLabel: {
      en: 'Demo Manual · 22 Pages',
      hi: 'डेमो मैनुअल · 22 पृष्ठ',
    },
    sampleQuestion: {
      en: 'How can I understand eligibility criteria?',
      hi: 'मैं पात्रता मानदंड को आसानी से कैसे समझ सकता हूँ?',
    },
    isDemo: true,
  },
  {
    id: 'scm-demo-3',
    category: 'Government Schemes',
    filterKey: 'livelihood',
    title: {
      en: 'Demo Student Startup & Micro-Credit Facilitation',
      hi: 'डेमो छात्र स्टार्टअप और सूक्ष्म-ऋण सुविधा योजना',
    },
    provider: {
      en: 'Sample Enterprise Guidebook · Demo Entry',
      hi: 'नमूना उद्यम गाइडबुक · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Illustrative breakdown of collateral-free prototype grants, incubation endorsements, and milestone reporting.',
      hi: 'बिना गारंटी प्रोटोटाइप अनुदान, इनक्यूबेशन अनुमोदन और प्रगति रिपोर्टिंग का उदाहरण विवरण।',
    },
    keyEligibility: {
      en: 'Demo criteria: Registered campus incubator team · Prototype stage',
      hi: 'डेमो मानदंड: पंजीकृत कैंपस इनक्यूबेटर टीम · प्रोटोटाइप चरण',
    },
    timelineLabel: {
      en: 'Demo Guide · 9 Pages',
      hi: 'डेमो गाइड · 9 पृष्ठ',
    },
    sampleQuestion: {
      en: 'Which scholarships are available for college students?',
      hi: 'कॉलेज के छात्रों के लिए कौन-सी छात्रवृत्तियाँ उपलब्ध हैं?',
    },
    isDemo: true,
  },
];

export const DEMO_EDUCATION_GUIDES: DemoCatalogItem[] = [
  {
    id: 'edu-demo-1',
    category: 'Education Guide',
    filterKey: 'admissions',
    title: {
      en: 'Demo University Counselling & Seat Allotment Guide',
      hi: 'डेमो विश्वविद्यालय काउंसलिंग और सीट आवंटन गाइड',
    },
    provider: {
      en: 'Sample Admissions Bulletin · Demo Entry',
      hi: 'नमूना प्रवेश बुलेटिन · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Walks through freeze, float, and slide choices along with physical document verification checkpoints.',
      hi: 'दस्तावेज़ सत्यापन जांच बिंदुओं के साथ फ्रीज, फ्लोट और स्लाइड विकल्पों की सरल व्याख्या।',
    },
    keyEligibility: {
      en: 'Demo checklist: Admit card, rank letter, category & income certificates',
      hi: 'डेमो चेकलिस्ट: प्रवेश पत्र, रैंक कार्ड, श्रेणी और आय प्रमाणपत्र',
    },
    timelineLabel: {
      en: 'Sample Guide · 11 Pages',
      hi: 'नमूना गाइड · 11 पृष्ठ',
    },
    sampleQuestion: {
      en: 'What documents are needed for a scholarship application?',
      hi: 'छात्रवृत्ति आवेदन के लिए कौन-से दस्तावेज़ आवश्यक होते हैं?',
    },
    isDemo: true,
  },
  {
    id: 'edu-demo-2',
    category: 'Education Guide',
    filterKey: 'verification',
    title: {
      en: 'Demo DigiLocker & Bonafide Verification Checklist',
      hi: 'डेमो डिजिलॉकर और बोनाफाइड सत्यापन चेकलिस्ट',
    },
    provider: {
      en: 'Sample Student Services Manual · Demo Entry',
      hi: 'नमूना छात्र सेवा मैनुअल · डेमो प्रविष्टि',
    },
    summary: {
      en: 'Clarifies common mismatches between Aadhaar name formats, mark sheets, and bank passbook records.',
      hi: 'आधार नाम प्रारूप, अंकतालिका और बैंक पासबुक रिकॉर्ड के बीच सामान्य त्रुटियों को ठीक करने की मार्गदर्शिका।',
    },
    keyEligibility: {
      en: 'Demo checklist: Self-attested copies + institution nodal officer stamp',
      hi: 'डेमो चेकलिस्ट: स्व-सत्यापित प्रतियाँ + संस्थान नोडल अधिकारी की मुहर',
    },
    timelineLabel: {
      en: 'Sample Guide · 6 Pages',
      hi: 'नमूना गाइड · 6 पृष्ठ',
    },
    sampleQuestion: {
      en: 'How can I understand eligibility criteria?',
      hi: 'मैं पात्रता मानदंड को आसानी से कैसे समझ सकता हूँ?',
    },
    isDemo: true,
  },
];

export const INITIAL_DEMO_DOCUMENTS: DemoDocument[] = [
  {
    id: 'doc-1',
    filename: 'Demo_Scholarship_Eligibility_Guide.pdf',
    title: 'Sample Undergraduate Merit Scholarship Guide (Demo)',
    pageCount: 18,
    sizeLabel: '1.4 MB',
    sizeBytes: 1468006,
    uploadedAt: 'Dec 01, 2026',
    category: 'Scholarships',
    status: 'Ready',
    sampleExcerpt:
      'Demo Content Only (Not Official Guidance): Applicants must ensure their institutional bonafide certificate carries the current academic session stamp and matching bank account seeding status before final submission.',
  },
  {
    id: 'doc-2',
    filename: 'Demo_Youth_Skill_Scheme_Overview.pdf',
    title: 'Sample Youth Skill & Apprenticeship Scheme Brief (Demo)',
    pageCount: 14,
    sizeLabel: '980 KB',
    sizeBytes: 1003520,
    uploadedAt: 'Nov 29, 2026',
    category: 'Government Schemes',
    status: 'Ready',
    sampleExcerpt:
      'Demo Content Only (Not Official Guidance): Eligible youth between 18 and 25 years in participating demo districts may register with an identity-linked mobile number and highest educational qualification proof.',
  },
  {
    id: 'doc-3',
    filename: 'Demo_University_Admissions_Checklist.pdf',
    title: 'Sample University Counselling & Seat Allotment Notes (Demo)',
    pageCount: 11,
    sizeLabel: '840 KB',
    sizeBytes: 860160,
    uploadedAt: 'Nov 27, 2026',
    category: 'Admissions',
    status: 'Ready',
    sampleExcerpt:
      'Demo Content Only (Not Official Guidance): During seat allotment rounds, verify original mark sheets, rank letters, and category certificates prior to locking your campus preference.',
  },
  {
    id: 'doc-4',
    filename: 'Demo_Higher_Education_Fee_Waiver_FAQ.pdf',
    title: 'Sample Higher Education Tuition Waiver Handbook (Demo)',
    pageCount: 9,
    sizeLabel: '620 KB',
    sizeBytes: 634880,
    uploadedAt: 'Nov 25, 2026',
    category: 'Education',
    status: 'Processing',
    sampleExcerpt:
      'Demo Content Only (Not Official Guidance): Simulated indexing preview for tuition waiver renewals, semester attendance thresholds, and annual family income certificate checks.',
  },
  {
    id: 'doc-5',
    filename: 'Demo_Scanned_Legacy_Notice_Sample.pdf',
    title: 'Sample Scanned Unreadable Circular Test (Demo)',
    pageCount: 4,
    sizeLabel: '410 KB',
    sizeBytes: 419840,
    uploadedAt: 'Nov 22, 2026',
    category: 'Government Schemes',
    status: 'Failed',
    sampleExcerpt:
      'Demo Content Only: This sample entry demonstrates the Failed processing state when a low-resolution scanned PDF cannot be parsed. Click Retry to simulate reprocessing.',
  },
];

export const INITIAL_SAVED_ANSWERS: SavedAnswerItem[] = [
  {
    id: 'saved-1',
    question: 'What documents are needed for a scholarship application?',
    answerSummary:
      'A standard demo scholarship checklist includes identity verification, an institutional bonafide certificate, previous academic transcripts, a current-year income certificate, and an Aadhaar-seeded bank passbook.',
    structuredBlocks: [
      {
        heading: 'Core Document Checklist (Demo Reference)',
        bullets: [
          'Identity & Residence Proof: Aadhaar card or valid state domicile certificate.',
          'Academic Records: Previous year mark sheet and current fee receipt.',
          'Institutional Verification: Signed Bonafide Student Certificate from your college.',
          'Financial & Bank Details: Current-year family income certificate and active bank passbook.',
        ],
      },
    ],
    citations: [
      {
        id: 'cit-saved-1',
        documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
        sectionHeading: 'Section 3.2 · Required Enclosures',
        pageNumber: 7,
        excerpt:
          'Demo Excerpt: All scholarship applications must attach clear PDF scans of the institutional bonafide letter, last qualifying examination mark sheet, valid income certificate, and bank passbook front page.',
        sourceType: 'Demo Official Guide',
        lastUpdated: 'Demo Edition 2026',
      },
    ],
    savedAt: 'Saved today',
    language: 'en',
  },
];
