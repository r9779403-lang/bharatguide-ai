import { ChatMessage, DemoDocument, Language, SourceCitation } from '../types/bharatguide';

interface DemoRagPayload {
  content: string;
  structuredBlocks: ChatMessage['structuredBlocks'];
  citations: SourceCitation[];
  noVerifiedSource?: boolean;
}

const DEMO_RESPONSES: Record<string, Record<Language, DemoRagPayload>> = {
  college_scholarships: {
    en: {
      content:
        'Here is a structured demo overview of how scholarship categories for college students are typically organized in India. Note that these entries are illustrative demo examples for interface preview.',
      structuredBlocks: [
        {
          heading: '1. Merit-Based & Academic Excellence Aid (Demo Category)',
          bullets: [
            'Supports undergraduate and postgraduate students scoring above institutional cutoffs.',
            'Usually requires verified previous-year transcripts and active college enrollment.',
          ],
        },
        {
          heading: '2. Merit-Cum-Means & Need-Based Support (Demo Category)',
          bullets: [
            'Designed for students from lower- and middle-income households pursuing technical or degree programs.',
            'Combines academic continuity with an annual family income threshold.',
          ],
        },
        {
          heading: '3. State & Special Category Stipends (Demo Category)',
          bullets: [
            'Includes hostel maintenance allowances, first-generation learner grants, and single-girl-child incentives.',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-cs-1',
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: 'Section 2.1 · Classification of Higher Education Grants',
          pageNumber: 4,
          excerpt:
            'Demo Excerpt: Higher education student support frameworks are grouped into Merit Grants, Means-Tested Tuition Waivers, and Residential Maintenance Stipends, subject to annual renewal verification.',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
        {
          id: 'cit-cs-2',
          documentTitle: 'Demo Admissions & Document Verification FAQ',
          sectionHeading: 'Section 1.4 · Renewal & Attendance Rules',
          pageNumber: 2,
          excerpt:
            'Demo Excerpt: Students applying for multi-year college scholarships must maintain minimum institutional attendance and upload promoted semester grade cards prior to the renewal window.',
          sourceType: 'Sample Circular',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
    hi: {
      content:
        'यहाँ कॉलेज के छात्रों के लिए छात्रवृत्ति श्रेणियों का एक सरल डेमो विवरण दिया गया है। कृपया ध्यान दें कि ये केवल इंटरफ़ेस प्रीव्यू के लिए उदाहरण प्रविष्टियाँ हैं।',
      structuredBlocks: [
        {
          heading: '1. मेरिट-आधारित छात्रवृत्ति (डेमो श्रेणी)',
          bullets: [
            'उच्च अंक प्राप्त करने वाले स्नातक और स्नातकोत्तर छात्रों के लिए।',
            'पिछले वर्ष की सत्यापित अंकतालिका और कॉलेज नामांकन प्रमाण आवश्यक होता है।',
          ],
        },
        {
          heading: '2. मेरिट-सह-साधन सहायता (डेमो श्रेणी)',
          bullets: [
            'कम और मध्यम आय वाले परिवारों के छात्रों की ट्यूशन फीस और पढ़ाई में सहायता के लिए।',
            'इसमें शैक्षणिक प्रदर्शन के साथ वार्षिक पारिवारिक आय सीमा देखी जाती है।',
          ],
        },
        {
          heading: '3. राज्य और विशेष श्रेणी वजीफा (डेमो श्रेणी)',
          bullets: [
            'इसमें छात्रावास भत्ता, प्रथम-पीढ़ी छात्र सहायता और विशेष प्रोत्साहन शामिल होते हैं।',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-cs-hi-1',
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: 'धारा 2.1 · उच्च शिक्षा अनुदान वर्गीकरण',
          pageNumber: 4,
          excerpt:
            'डेमो अंश: उच्च शिक्षा छात्र सहायता को मुख्यतः मेरिट अनुदान, आय-आधारित शुल्क छूट और छात्रावास भत्ते में विभाजित किया गया है।',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
  },
  scholarship_documents: {
    en: {
      content:
        'Based on the sample student aid handbook, keep these core documents scanned and verified before starting an application (demo checklist):',
      structuredBlocks: [
        {
          heading: 'Essential Student & Financial Checklist',
          bullets: [
            'Identity Proof: Aadhaar card or official student photo ID with matching name spelling.',
            'Bonafide Certificate: Issued on college letterhead for the current academic year.',
            'Academic Transcripts: Mark sheets from the last qualifying examination and current fee receipt.',
            'Income & Category Proof: Valid current-year income certificate from a revenue authority (and caste/domicile proof if applicable).',
            'Bank Passbook: Active student bank account seeded with Aadhaar for direct benefit transfer.',
          ],
        },
        {
          heading: 'Common Rejection Reasons to Avoid',
          paragraphs: [
            'Ensure your name spelling matches identically across your mark sheet, Aadhaar record, and bank account. Blurry PDF scans or expired income certificates are the leading cause of verification holds.',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-sd-1',
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: 'Section 3.2 · Required Enclosures & Formats',
          pageNumber: 7,
          excerpt:
            'Demo Excerpt: Applicants must ensure their institutional bonafide certificate carries the current academic session stamp and matching bank account seeding status before final submission.',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
        {
          id: 'cit-sd-2',
          documentTitle: 'Demo Admissions & Document Verification FAQ',
          sectionHeading: 'Section 2.3 · Revenue Authority Certificates',
          pageNumber: 4,
          excerpt:
            'Demo Excerpt: Income certificates issued by competent revenue authorities must fall within the current financial year; provisional slips without QR verification may trigger a hold.',
          sourceType: 'Sample Circular',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
    hi: {
      content:
        'नमूना छात्र सहायता हैंडबुक के आधार पर, आवेदन शुरू करने से पहले इन मुख्य दस्तावेज़ों को स्कैन और सत्यापित रखें (डेमो चेकलिस्ट):',
      structuredBlocks: [
        {
          heading: 'मुख्य दस्तावेज़ सूची',
          bullets: [
            'पहचान प्रमाण: आधार कार्ड या वैध छात्र फोटो पहचान पत्र (नाम की वर्तनी समान हो)।',
            'बोनाफाइड प्रमाणपत्र: वर्तमान शैक्षणिक सत्र के लिए कॉलेज लेटरहेड पर जारी।',
            'शैक्षणिक रिकॉर्ड: पिछली परीक्षा की अंकतालिका और वर्तमान वर्ष की शुल्क रसीद।',
            'आय और श्रेणी प्रमाणपत्र: सक्षम राजस्व अधिकारी द्वारा जारी चालू वर्ष का आय प्रमाणपत्र।',
            'बैंक पासबुक: प्रत्यक्ष लाभ अंतरण (DBT) के लिए आधार से जुड़ा सक्रिय बैंक खाता।',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-sd-hi-1',
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: 'धारा 3.2 · आवश्यक संलग्नक',
          pageNumber: 7,
          excerpt:
            'डेमो अंश: आवेदन पत्र के साथ वर्तमान सत्र का बोनाफाइड प्रमाणपत्र, अंकतालिका, वैध आय प्रमाणपत्र और बैंक पासबुक की स्पष्ट PDF प्रति संलग्न करें।',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
  },
  scheme_hindi: {
    en: {
      content:
        'यहाँ इस डेमो सरकारी योजना का सरल और रोज़मर्रा की हिंदी में सार दिया गया है (Demo Bilingual Explanation):',
      structuredBlocks: [
        {
          heading: 'सरल हिंदी सारांश (Demo Youth Skill & Apprenticeship Scheme)',
          paragraphs: [
            'इस डेमो योजना का उद्देश्य कॉलेज और डिप्लोमा छात्रों को पढ़ाई के साथ व्यावहारिक प्रशिक्षण (इंटर्नशिप/अप्रेंटिसशिप) और मासिक वजीफा उपलब्ध कराना है।',
          ],
          bullets: [
            'कौन आवेदन कर सकता है: 18 से 25 वर्ष के युवा जिनके पास डिप्लोमा या स्नातक स्तर का नामांकन है।',
            'मुख्य लाभ: प्रशिक्षण अवधि के दौरान प्रत्यक्ष बैंक खाते में सहायता राशि और प्रमाणपत्र।',
            'आवेदन प्रक्रिया: आधार-लिंक्ड मोबाइल नंबर से पंजीकरण करें और शैक्षणिक प्रमाण अपलोड करें।',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-sh-1',
          documentTitle: 'Demo Civic Welfare & Skill Scheme Circular (Bilingual)',
          sectionHeading: 'Clause 5.1 · Youth Eligibility & Stipend Overview',
          pageNumber: 5,
          excerpt:
            'Demo Excerpt: Eligible youth between 18 and 25 years residing in participating districts may register with an Aadhaar-linked mobile number and highest educational qualification proof.',
          sourceType: 'Sample Circular',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
    hi: {
      content:
        'यहाँ इस डेमो सरकारी योजना को बिल्कुल सरल हिंदी में समझाया गया है:',
      structuredBlocks: [
        {
          heading: 'योजना का सरल अर्थ (डेमो युवा कौशल और प्रशिक्षुता योजना)',
          paragraphs: [
            'यह डेमो योजना युवाओं को उद्योग-आधारित कौशल प्रशिक्षण दिलाने और प्रशिक्षण के दौरान आर्थिक सहायता प्रदान करने के लिए बनाई गई है।',
          ],
          bullets: [
            'आयु सीमा (डेमो): 18 से 25 वर्ष के भारतीय नागरिक जो डिप्लोमा या कॉलेज की पढ़ाई कर रहे हैं।',
            'क्या लाभ मिलता है: प्रमाणित प्रशिक्षण मॉड्यूल और निर्धारित मासिक वजीफा।',
            'ज़रूरी कागज़ात: पहचान पत्र, शैक्षणिक प्रमाणपत्र और सक्रिय बैंक खाता विवरण।',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-sh-hi-1',
          documentTitle: 'Demo Civic Welfare & Skill Scheme Circular (Bilingual)',
          sectionHeading: 'खंड 5.1 · पात्रता और लाभ विवरण',
          pageNumber: 5,
          excerpt:
            'डेमो अंश: 18 से 25 वर्ष की आयु के पात्र युवा आधार-लिंक्ड मोबाइल नंबर और शैक्षणिक योग्यता प्रमाण के साथ पंजीकरण कर सकते हैं।',
          sourceType: 'Sample Circular',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
  },
  eligibility_criteria: {
    en: {
      content:
        'Official eligibility rules often combine four independent checks. Breaking any circular down into these four questions makes verification straightforward:',
      structuredBlocks: [
        {
          heading: '4-Step Eligibility Breakdown Framework',
          bullets: [
            '1. Academic Status: Check whether full-time enrollment, minimum percentage, or specific stream requirements apply.',
            '2. Household Income Ceiling: Verify if the limit applies to combined annual family income and which certificate authority is accepted.',
            '3. Residence & Category Scope: Confirm whether the scheme is national or restricted to state domicile residents.',
            '4. Non-Overlap Rule: Many grants disallow receiving two full tuition scholarships simultaneously—check clause notes for exclusions.',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-ec-1',
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: 'Section 1.2 · Interpreting Eligibility Clauses',
          pageNumber: 3,
          excerpt:
            'Demo Excerpt: Applicants must satisfy all cumulative criteria—academic cut-off, annual household income cap, and domicile status—and declare any concurrent financial assistance.',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
    hi: {
      content:
        'किसी भी सरकारी योजना या छात्रवृत्ति की पात्रता को समझने के लिए आप उसे इन 4 सरल हिस्सों में बाँट सकते हैं:',
      structuredBlocks: [
        {
          heading: 'पात्रता समझने के 4 आसान चरण',
          bullets: [
            '1. शैक्षणिक स्थिति: देखें कि क्या न्यूनतम अंक प्रतिशत या नियमित कॉलेज प्रवेश अनिवार्य है।',
            '2. पारिवारिक आय सीमा: जांचें कि कुल वार्षिक पारिवारिक आय की अधिकतम सीमा क्या है।',
            '3. निवास और श्रेणी नियम: पुष्टि करें कि योजना राष्ट्रीय स्तर की है या राज्य-विशेष निवासियों के लिए।',
            '4. दोहरे लाभ की शर्त: कई योजनाओं में एक साथ दो समान छात्रवृत्तियाँ लेने की अनुमति नहीं होती।',
          ],
        },
      ],
      citations: [
        {
          id: 'cit-ec-hi-1',
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: 'धारा 1.2 · पात्रता मानदंड की व्याख्या',
          pageNumber: 3,
          excerpt:
            'डेमो अंश: आवेदक को शैक्षणिक अंक, वार्षिक आय सीमा और निवास संबंधी सभी शर्तों को एक साथ पूरा करना आवश्यक होता है।',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    },
  },
};

function detectPromptKey(query: string): string {
  const q = query.toLowerCase();
  if (
    q.includes('stock') ||
    q.includes('crypto') ||
    q.includes('weather') ||
    q.includes('cricket') ||
    q.includes('lottery') ||
    q.includes('no source') ||
    q.includes('unverified') ||
    q.includes('शेयर बाजार') ||
    q.includes('मौसम') ||
    q.includes('सत्यापित स्रोत नहीं')
  ) {
    return 'no_source';
  }
  if (
    q.includes('hindi') ||
    q.includes('सरल हिंदी') ||
    q.includes('scheme') ||
    q.includes('योजना')
  ) {
    return 'scheme_hindi';
  }
  if (
    q.includes('document') ||
    q.includes('दस्तावेज़') ||
    q.includes('needed') ||
    q.includes('certificate') ||
    q.includes('admission') ||
    q.includes('प्रवेश')
  ) {
    return 'scholarship_documents';
  }
  if (
    q.includes('eligibility') ||
    q.includes('criteria') ||
    q.includes('पात्रता')
  ) {
    return 'eligibility_criteria';
  }
  if (q.includes('scholarship') || q.includes('छात्रवृत्ति')) {
    return 'college_scholarships';
  }
  return 'custom';
}

export async function queryBharatGuideAssistant(params: {
  query: string;
  language: Language;
  promptKey?: string;
  attachedDocument?: DemoDocument | null;
}): Promise<DemoRagPayload> {
  const { query, language, promptKey, attachedDocument } = params;

  // Simulated network latency matching future FastAPI /api/rag/query behavior
  await new Promise((resolve) => setTimeout(resolve, 750));

  if (attachedDocument) {
    const isHindi = language === 'hi';
    return {
      content: isHindi
        ? `आपके चुने गए दस्तावेज़ "${attachedDocument.filename}" के आधार पर यहाँ डेमो विश्लेषण प्रस्तुत है:`
        : `Here is a grounded demo summary based on your selected PDF "${attachedDocument.filename}":`,
      structuredBlocks: [
        {
          heading: isHindi
            ? 'दस्तावेज़ का मुख्य सारांश (डेमो प्रीव्यू)'
            : 'Document Key Takeaways (Demo Preview)',
          paragraphs: [
            isHindi
              ? `आपके प्रश्न "${query}" के संदर्भ में दस्तावेज़ में मुख्य पात्रता शर्तें, आवश्यक संलग्नक और समय-सीमा से जुड़े बिंदु चिह्नित किए गए हैं।`
              : `In response to "${query}", this document outlines step-by-step verification checks, required supporting certificates, and submission timelines.`,
          ],
          bullets: [
            isHindi
              ? `दस्तावेज़ श्रेणी: ${attachedDocument.category} (${attachedDocument.pageCount} पृष्ठ)`
              : `Document Scope: ${attachedDocument.category} (${attachedDocument.pageCount} pages scanned in demo mode)`,
            isHindi
              ? 'सुझाव: आवेदन जमा करने से पहले पृष्ठ पर दिए गए सत्यापन मानकों की पुष्टि करें।'
              : 'Recommended Next Step: Cross-check the highlighted excerpt below before submitting any forms.',
          ],
        },
      ],
      citations: [
        {
          id: `cit-doc-${Date.now()}`,
          documentTitle: attachedDocument.title,
          sectionHeading: 'Highlighted Passage · Uploaded Document',
          pageNumber: Math.min(4, Math.max(1, Math.floor(attachedDocument.pageCount / 2))),
          excerpt: attachedDocument.sampleExcerpt,
          sourceType: attachedDocument.isUserUploaded
            ? 'Uploaded Demo PDF'
            : 'Demo Official Guide',
          lastUpdated: attachedDocument.uploadedAt,
        },
      ],
    };
  }

  const resolvedKey = promptKey || detectPromptKey(query);

  if (resolvedKey === 'no_source') {
    const isHindi = language === 'hi';
    return {
      noVerifiedSource: true,
      content: isHindi
        ? `डेमो ज्ञान भंडार या आपके अपलोड किए गए दस्तावेज़ों में "${query}" के लिए कोई सत्यापित आधिकारिक स्रोत नहीं मिला।`
        : `I could not find a verified official document or uploaded PDF covering "${query}" in the current demo knowledge base.`,
      structuredBlocks: [
        {
          heading: isHindi
            ? 'आप आगे क्या कर सकते हैं'
            : 'Recommended Next Steps',
          bullets: isHindi
            ? [
                'अपना प्रश्न छात्रवृत्ति, सरकारी योजना, प्रवेश या आधिकारिक दस्तावेज़ों तक सीमित करके पुनः पूछें।',
                'यदि आपके पास इस विषय से जुड़ा आधिकारिक PDF परिपत्र है, तो उसे अपलोड करके प्रश्न पूछें।',
              ]
            : [
                'Rephrase your question around scholarships, civic schemes, education guides, or required documents.',
                'Upload an official PDF circular using the paperclip button to analyze that document directly.',
              ],
        },
      ],
      citations: [],
    };
  }

  if (resolvedKey === 'custom') {
    const isHindi = language === 'hi';
    return {
      content: isHindi
        ? `आपके प्रश्न "${query}" के लिए यहाँ डेमो मार्गदर्शन दिया गया है (प्रोटोटाइप पूर्वावलोकन):`
        : `Here is a structured demo guide for your question: "${query}"`,
      structuredBlocks: [
        {
          heading: isHindi
            ? 'सरल चरण-दर-चरण मार्गदर्शन (डेमो)'
            : 'Plain-Language Guidance (Demo Preview)',
          bullets: isHindi
            ? [
                'पात्रता की पुष्टि करें: आयु, शैक्षणिक स्तर और पारिवारिक आय सीमा जैसे मुख्य नियमों की जांच करें।',
                'आवश्यक दस्तावेज़ तैयार रखें: पहचान पत्र, वर्तमान बोनाफाइड या निवास प्रमाण और आधार-लिंक्ड बैंक विवरण।',
                'आधिकारिक स्रोत से मिलान करें: आवेदन करने से पहले नीचे दिए गए दस्तावेज़ संदर्भ को देखें।',
              ]
            : [
                'Verify Core Eligibility: Confirm academic status, household income limits, and regional scope first.',
                'Prepare Supporting PDFs: Keep your photo ID, academic records, and current-year certificates ready.',
                'Review Cited Clauses: Use the source card below to inspect exact page references before applying.',
              ],
        },
      ],
      citations: [
        {
          id: `cit-custom-${Date.now()}`,
          documentTitle: 'Demo Scholarship & Student Aid Handbook (Sample)',
          sectionHeading: isHindi
            ? 'धारा 1.1 · सामान्य मार्गदर्शन और सत्यापन'
            : 'Section 1.1 · General Guidance & Verification',
          pageNumber: 2,
          excerpt: isHindi
            ? 'डेमो अंश: किसी भी छात्रवृत्ति या योजना के लिए आवेदन करते समय सभी प्रमाणपत्र स्पष्ट PDF प्रारूप में और वर्तमान सत्र के अनुरूप होने चाहिए।'
            : 'Demo Excerpt: Before submitting any student aid or civic scheme form, confirm current-session validity across identity, income, and institutional certificates.',
          sourceType: 'Demo Official Guide',
          lastUpdated: 'Demo Edition 2026',
        },
      ],
    };
  }

  const pack = DEMO_RESPONSES[resolvedKey] || DEMO_RESPONSES.college_scholarships;
  const responseLanguage: Language =
    resolvedKey === 'scheme_hindi' && query.toLowerCase().includes('hindi')
      ? 'en'
      : language;

  return pack[responseLanguage];
}
