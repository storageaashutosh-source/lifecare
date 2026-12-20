/** Compact bilingual UI dictionary. t(key, lang) falls back to English. */
export const dict = {
  // nav / common
  'nav.home': { en: 'Home', ne: 'गृहपृष्ठ' },
  'nav.dashboard': { en: 'Dashboard', ne: 'ड्यासबोर्ड' },
  'nav.assistant': { en: 'AI Assistant', ne: 'एआई सहायक' },
  'nav.documents': { en: 'Documents', ne: 'कागजात' },
  'nav.directory': { en: 'Directory', ne: 'निर्देशिका' },
  'nav.profile': { en: 'Profile', ne: 'प्रोफाइल' },
  'nav.logout': { en: 'Log out', ne: 'लग आउट' },
  'nav.login': { en: 'Log in', ne: 'लग इन' },
  'nav.getStarted': { en: 'Get Started', ne: 'सुरु गर्नुहोस्' },
  'common.language': { en: 'Language', ne: 'भाषा' },
  'common.loading': { en: 'Loading…', ne: 'लोड हुँदैछ…' },
  'common.save': { en: 'Save', ne: 'सुरक्षित गर्नुहोस्' },
  'common.cancel': { en: 'Cancel', ne: 'रद्द गर्नुहोस्' },
  'common.delete': { en: 'Delete', ne: 'मेटाउनुहोस्' },
  'common.ask': { en: 'Ask', ne: 'सोध्नुहोस्' },
  'common.back': { en: 'Back', ne: 'फिर्ता' },
  'common.next': { en: 'Next', ne: 'अर्को' },
  'common.sample': { en: 'SAMPLE DATA', ne: 'नमुना डाटा' },
  'common.demoMode': { en: 'Demo AI mode', ne: 'डेमो एआई मोड' },
  'common.learnMore': { en: 'Learn more', ne: 'थप जान्नुहोस्' },

  // modules
  'mod.youth': { en: 'YouthCare', ne: 'युथकेयर' },
  'mod.elder': { en: 'ElderCare', ne: 'एल्डरकेयर' },
  'mod.condition': { en: 'ConditionCare', ne: 'कन्डिसनकेयर' },
  'mod.youth.desc': {
    en: 'Private, age-appropriate health education for adolescents.',
    ne: 'किशोरहरूका लागि निजी, उमेरअनुकूल स्वास्थ्य शिक्षा।',
  },
  'mod.elder.desc': {
    en: 'Simplified healthcare assistance with voice support for elderly users.',
    ne: 'वृद्ध प्रयोगकर्ताका लागि आवाज सहयोगसहित सरल स्वास्थ्य सहायता।',
  },
  'mod.condition.desc': {
    en: 'Organize records, prescriptions and reminders for chronic conditions.',
    ne: 'दीर्घकालीन रोगका लागि अभिलेख, पर्ची र रिमाइन्डर व्यवस्थित गर्नुहोस्।',
  },

  // landing
  'land.badge': { en: 'AI-powered healthcare literacy for Nepal', ne: 'नेपालका लागि एआई-आधारित स्वास्थ्य साक्षरता' },
  'land.heroTitle1': { en: 'Bridging the', ne: 'स्वास्थ्य सूचना' },
  'land.heroTitle2': { en: 'Healthcare Information Gap', ne: 'खाडललाई जोड्दै' },
  'land.heroSub': {
    en: 'LIFECARE makes trustworthy health information accessible, understandable and private for adolescents, elderly citizens and people living with chronic conditions — in Nepali and English.',
    ne: 'LIFECARE ले किशोरहरू, वृद्ध नागरिक र दीर्घकालीन रोगीहरूलाई भरपर्दो स्वास्थ्य जानकारी नेपाली र अंग्रेजीमा सहज, बुझ्नयोग्य र निजी रूपमा उपलब्ध गराउँछ।',
  },
  'land.startJourney': { en: 'Start your journey', ne: 'आफ्नो यात्रा सुरु गर्नुहोस्' },
  'land.exploreModules': { en: 'Explore modules', ne: 'मोड्युलहरू हेर्नुहोस्' },
  'land.problem': { en: 'The information gap is real', ne: 'सूचना खाडल वास्तविक छ' },
  'land.problemSub': {
    en: 'Healthcare information is not equally accessible or understandable to everyone. Different groups face different barriers.',
    ne: 'स्वास्थ्य सूचना सबैका लागि समान रूपमा सहज वा बुझ्नयोग्य छैन। फरक समूहलाई फरक बाधा छ।',
  },
  'land.needYouth': { en: 'Adolescents', ne: 'किशोरहरू' },
  'land.needYouthDesc': {
    en: 'Lack private, age-appropriate and scientifically accurate sexual and reproductive health education.',
    ne: 'निजी, उमेरअनुकूल र वैज्ञानिक रूपमा सही यौन तथा प्रजनन स्वास्थ्य शिक्षाको अभाव।',
  },
  'land.needElder': { en: 'Elderly citizens', ne: 'वृद्ध नागरिकहरू' },
  'land.needElderDesc': {
    en: 'Struggle with medical terminology, prescriptions, appointments and digital healthcare services.',
    ne: 'चिकित्सा शब्द, पर्ची, भेटघाट र डिजिटल स्वास्थ्य सेवामा कठिनाइ।',
  },
  'land.needChronic': { en: 'Chronic conditions', ne: 'दीर्घकालीन रोग' },
  'land.needChronicDesc': {
    en: 'Need help organizing records, understanding instructions and maintaining continuity of care.',
    ne: 'अभिलेख व्यवस्थापन, निर्देशन बुझ्न र उपचारको निरन्तरता कायम गर्न सहयोग चाहिन्छ।',
  },
  'land.why': { en: 'Why LIFECARE works', ne: 'LIFECARE किन प्रभावकारी छ' },
  'land.verified': { en: 'Verified sources', ne: 'प्रमाणित स्रोत' },
  'land.verifiedDesc': {
    en: 'Answers are retrieved from a curated knowledge base built on WHO, Nepal MoHP and recognized health institutions — with citations.',
    ne: 'उत्तरहरू WHO, नेपाल स्वास्थ्य मन्त्रालय र मान्यताप्राप्त संस्थाहरूमा आधारित ज्ञान आधारबाट स्रोतसहित लिइन्छ।',
  },
  'land.twoLang': { en: 'Nepali + English', ne: 'नेपाली + अंग्रेजी' },
  'land.twoLangDesc': {
    en: 'Every module supports both languages with adjustable complexity and accessibility options.',
    ne: 'हरेक मोड्युलले दुवै भाषा, समायोजनयोग्य जटिलता र पहुँचयोग्यता विकल्प सहयोग गर्छ।',
  },
  'land.privacy': { en: 'Privacy first', ne: 'गोपनीयता पहिले' },
  'land.privacyDesc': {
    en: 'Anonymous youth questions, permission-based caregiver access and no real patient data anywhere.',
    ne: 'गोप्य किशोर प्रश्न, अनुमतिमा आधारित केयरगिभर पहुँच, र कुनै पनि ठाउँमा वास्तविक रोगी डाटा छैन।',
  },
  'land.care': { en: 'Human care stays central', ne: 'मानवीय हेरचाह केन्द्रमा' },
  'land.careDesc': {
    en: 'LIFECARE never diagnoses, prescribes or changes treatment — it guides users to the right professional care.',
    ne: 'LIFECARE ले कहिल्यै निदान, औषधि वा उपचार परिवर्तन गर्दैन — उचित पेशेवर हेरचापतर्फ मार्गदर्शन गर्छ।',
  },
  'land.cta': { en: 'Ready to make health information equal?', ne: 'स्वास्थ्य सूचना समान बनाउन तयार हुनुहुन्छ?' },
  'land.ctaSub': {
    en: 'Create your free account and choose the support that fits you.',
    ne: 'निःशुल्क खाता बनाउनुहोस् र आफूलाई मिल्ने सहायता रोज्नुहोस्।',
  },

  // auth
  'auth.login': { en: 'Welcome back', ne: 'पुनः स्वागत छ' },
  'auth.signup': { en: 'Create your account', ne: 'आफ्नो खाता बनाउनुहोस्' },
  'auth.email': { en: 'Email address', ne: 'इमेल ठेगाना' },
  'auth.password': { en: 'Password', ne: 'पासवर्ड' },
  'auth.fullName': { en: 'Full name', ne: 'पूरा नाम' },
  'auth.noAccount': { en: 'New to LIFECARE?', ne: 'LIFECARE मा नयाँ हुनुहुन्छ?' },
  'auth.haveAccount': { en: 'Already have an account?', ne: 'पहिलेनै खाता छ?' },
  'auth.privacyNote': {
    en: 'Your health questions are private. We never sell data, and demonstrations use clearly-labelled sample data only.',
    ne: 'तपाईंको स्वास्थ्य प्रश्न गोप्य हुन्छ। हामी डाटा बेच्दैनौं, र प्रदर्शनमा स्पष्ट रूपमा चिन्ह लगाइएको नमुना डाटा मात्र प्रयोग हुन्छ।',
  },
  'auth.demoAccounts': { en: 'Quick demo logins', ne: 'द्रुत डेमो लगइन' },
  'auth.demoHint': {
    en: 'Demo accounts are preloaded with sample reminders and documents.',
    ne: 'डेमो खाताहरूमा नमुना रिमाइन्डर र कागजात पहिलेनै छन्।',
  },

  // onboarding
  'onb.title': { en: 'Let’s personalize LIFECARE for you', ne: 'LIFECARE लाई तपाईंका लागि व्यक्तिगत बनाऔं' },
  'onb.step': { en: 'Step', ne: 'चरण' },
  'onb.chooseLanguage': { en: 'Choose your preferred language', ne: 'आफ्नो मनपर्ने भाषा रोज्नुहोस्' },
  'onb.chooseModule': { en: 'What kind of support are you looking for?', ne: 'तपाईंलाई कस्तो सहायता चाहिएको छ?' },
  'onb.accessibility': { en: 'Accessibility preferences', ne: 'पहुँचयोग्यता प्राथमिकता' },
  'onb.fontScale': { en: 'Text size', ne: 'अक्षरको आकार' },
  'onb.highContrast': { en: 'High contrast mode', ne: 'उच्च कन्ट्रास्ट मोड' },
  'onb.largeButtons': { en: 'Larger buttons and inputs', ne: 'ठूला बटन र इनपुट' },
  'onb.voice': { en: 'Enable voice assistant', ne: 'आवाज सहायक सक्रिय गर्नुहोस्' },
  'onb.finish': { en: 'Go to my dashboard', ne: 'मेरो ड्यासबोर्डमा जानुहोस्' },

  // dashboard
  'dash.quick': { en: 'Quick access', ne: 'द्रुत पहुँच' },
  'dash.reminders': { en: 'Upcoming reminders', ne: 'आउँदो रिमाइन्डर' },
  'dash.documents': { en: 'Recent documents', ne: 'हालका कागजात' },
  'dash.askAI': { en: 'Ask the health assistant', ne: 'स्वास्थ्य सहायकलाई सोध्नुहोस्' },
  'dash.upload': { en: 'Upload a report', ne: 'रिपोर्ट अपलोड गर्नुहोस्' },
  'dash.topics': { en: 'Health topics', ne: 'स्वास्थ्य विषयहरू' },
  'dash.findHelp': { en: 'Find services', ne: 'सेवा खोज्नुहोस्' },
  'dash.noReminders': { en: 'No reminders yet — add one to get started.', ne: 'अहिले रिमाइन्डर छैन — सुरु गर्न एक थप्नुहोस्।' },

  // assistant
  'ai.title': { en: 'AI Health Information Assistant', ne: 'एआई स्वास्थ्य सूचना सहायक' },
  'ai.subtitle': {
    en: 'Ask health questions and get understandable answers grounded in verified sources.',
    ne: 'स्वास्थ्य प्रश्न सोध्नुहोस् र प्रमाणित स्रोतमा आधारित बुझ्नयोग्य उत्तर पाउनुहोस्।',
  },
  'ai.placeholder': { en: 'Type your health question here…', ne: 'आफ्नो स्वास्थ्य प्रश्न यहाँ लेख्नुहोस्…' },
  'ai.anonymous': { en: 'Ask anonymously (not saved to my profile)', ne: 'गोप्य रूपमा सोध्ने (प्रोफाइलमा सुरक्षित हुँदैन)' },
  'ai.sources': { en: 'Sources', ne: 'स्रोतहरू' },
  'ai.disclaimer': {
    en: 'Educational information only — not a medical diagnosis or prescription.',
    ne: 'शैक्षिक जानकारी मात्र — चिकित्सा निदान वा औषधि होइन।',
  },
  'ai.suggestions': { en: 'Try asking', ne: 'यसरी सोध्नुहोस्' },

  // documents
  'doc.title': { en: 'Medical Document Management', ne: 'चिकित्सा कागजात व्यवस्थापन' },
  'doc.upload': { en: 'Upload medical document', ne: 'चिकित्सा कागजात अपलोड गर्नुहोस्' },
  'doc.uploadHint': {
    en: 'PDF, text or image files up to 10 MB. Digital PDFs are text-extracted; image OCR runs in clearly-labelled demo mode in this environment.',
    ne: 'PDF, टेक्स्ट वा तस्बिर (१० MB सम्म)। डिजिटल PDF बाट पाठ निकालिन्छ; यो वातावरणमा तस्बिर OCR स्पष्ट डेमो मोडमा हुन्छ।',
  },
  'doc.trySamples': { en: 'Or try a clearly-labelled sample', ne: 'वा स्पष्ट नमुना प्रयोग गर्नुहोस्' },
  'doc.explain': { en: 'Explain simply', ne: 'सरल भाषामा बुझाउनुहोस्' },
  'doc.extracted': { en: 'Extracted text', ne: 'निकालिएको पाठ' },
  'doc.findings': { en: 'Key points explained', ne: 'मुख्य कुरा बुझाइएको' },
  'doc.glossary': { en: 'Terms in this document', ne: 'यो कागजातका शब्दहरू' },
  'doc.questions': { en: 'Questions for your doctor', ne: 'डाक्टरसँग सोध्ने प्रश्नहरू' },
  'doc.mode': { en: 'Extraction', ne: 'निकासी' },

  // directory
  'dir.title': { en: 'Healthcare Resource Directory', ne: 'स्वास्थ्य स्रोत निर्देशिका' },
  'dir.hotlines': { en: 'National helplines (verified)', ne: 'राष्ट्रिय हेल्पलाइन (प्रमाणित)' },
  'dir.facilities': { en: 'Health facilities', ne: 'स्वास्थ्य संस्थाहरू' },
  'dir.services': { en: 'Trusted health services', ne: 'विश्वासिलो स्वास्थ्य सेवा' },
  'dir.all': { en: 'All', ne: 'सबै' },
  'dir.sampleNotice': {
    en: 'Facility listings are clearly-labelled SAMPLE demo data and are not connected to real hospital systems. Helplines above are real.',
    ne: 'संस्था सूची स्पष्ट रूपमा नमुना डेमो डाटा हो र वास्तविक अस्पताल प्रणालीसँग जोडिएको छैन। माथिका हेल्पलाइन वास्तविक हुन्।',
  },

  // profile
  'prof.title': { en: 'Profile & Privacy Settings', ne: 'प्रोफाइल र गोपनीयता सेटिङ' },
  'prof.caregiver': { en: 'Caregiver access', ne: 'केयरगिभर पहुँच' },
  'prof.caregiverNote': {
    en: 'Caregiver access is strictly permission-based. You can withdraw consent at any time.',
    ne: 'केयरगिभर पहुँच कडाइका साथ अनुमतिमा आधारित छ। तपाईं जुनसुकै बेला सहमति फिर्ता लिन सक्नुहुन्छ।',
  },
  'prof.consent': { en: 'I grant my caregiver access to reminders and reports', ne: 'मेरो केयरगिभरलाई रिमाइन्डर र रिपोर्ट हेर्न अनुमति दिन्छु' },
  'prof.privacy': { en: 'Privacy commitments', ne: 'गोपनीयता प्रतिबद्धता' },
}

export function t(key, lang = 'en') {
  return dict[key]?.[lang] || dict[key]?.['en'] || key
}
