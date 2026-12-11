import { createContext, useContext, useEffect, useState } from 'react';

// Full-site UI copy in Sinhala, Tamil and English.
// NOTE: machine/best-effort translation — have native speakers review before
// relying on this for real government guidance (same caution as the passport
// case content in data/passport.js).
const STRINGS = {
  en: {
    tagline: 'Government services, made clear',
    heroTitle: 'Your passport, step by step.',
    heroSub: 'Ask in Sinhala, Tamil or English. Get the official steps, documents and fees — each with a source link and last-checked date.',
    newPassport: 'New passport', child: 'Child passport', lost: 'Lost passport', abroad: 'I am abroad',
    getStarted: 'Get started', notClear: 'Not clear? Call 1962',
    askPlaceholder: 'e.g. I lost my passport while working in Dubai',

    // Nav / footer
    navHow: 'How it works', navServices: 'Services',
    statCases: 'passport cases verified', statLangs: 'languages: සිං · த · EN', statForms: 'official forms mapped', statHotline: 'hotline, one tap away',
    footerTagline: 'A multilingual government-service guidance assistant for Sri Lanka. Not an official government website — always follow the linked official source.',
    footerPassport: 'Passport', footerHelp: 'Help', footerOfficial: 'Official',
    footerAllCases: 'All cases', footerFeeCalc: 'Fee calculator', footerForms: 'Forms',
    footerHotline: 'Hotline 1962', footerOffices: 'Offices & hours', footerContacts: 'Contacts',
    footerMissions: 'Overseas Missions',
    footerBottom: '© 2026 PublicHelp LK · Research prototype', footerChecked: 'Passport data last checked 12 November 2026',

    // Landing sections
    howEyebrow: 'How it works', howTitle: 'From a question to an official next step — in 5 moves',
    howBody: 'The proposed user journey, built into every passport guide.',
    journeySteps: [
      { title: 'Ask a real-life question', text: 'In Sinhala, Tamil or English — in your own words.' },
      { title: 'Detect goal & language', text: 'We identify the task you are trying to complete.' },
      { title: 'Retrieve official evidence', text: 'Only details confirmed on official pages are used.' },
      { title: 'Present a clear sequence', text: 'Numbered steps, documents and fees, in order.' },
      { title: 'Link to the agency', text: 'Every step points to the responsible department.' },
    ],
    stepWord: 'STEP',
    safetyNote: 'Safety rule: if official evidence is missing or unclear, we say so and direct you to the responsible agency — never a guess.',

    servicesEyebrow: 'Services', servicesTitle: 'Starting with passports. Growing to every common task.',
    servicesBody: 'Initial scope: 10–20 common government-service tasks, each tested against a human-verified answer key.',
    services: [
      { title: 'Passport services', text: '15 verified cases: new, urgent, child, lost, overseas, amendments and more.', live: true },
      { title: 'Birth certificate copy', text: 'Order a certified copy from the Registrar General.' },
      { title: 'National Identity Card', text: 'First NIC, replacement and corrections.' },
      { title: 'Driving licence', text: 'Learner permits, renewals and international permits.' },
      { title: 'Police clearance', text: 'Certificates for overseas employment and migration.' },
      { title: 'Marriage registration', text: 'Registering a marriage and obtaining copies.' },
    ],
    liveTag: '● Live', comingSoon: 'Coming soon', openGuide: 'Open guide',

    ctaTitle: 'Ready to sort out your passport?', ctaBody: 'No account needed — browse the guide, tick off documents and calculate fees.',

    // Sidebar / dashboard chrome
    navMain: 'Main', navPassportGroup: 'Passport services', navOtherGroup: 'Other services',
    navOverview: 'Overview', navAssistant: 'Ask the assistant', navGuide: 'Passport guide',
    navFees: 'Fee calculator', navForms: 'Forms & downloads', navOffices: 'Offices & hours', navContacts: 'Contacts',
    navBirth: 'Birth certificate', navNic: 'National ID (NIC)', navDriving: 'Driving licence', navPolice: 'Police clearance',
    soon: 'Soon',
    topSearchPlaceholder: 'Ask anything… e.g. passport for my baby',

    // Overview
    goodMorning: 'Good morning', goodAfternoon: 'Good afternoon', goodEvening: 'Good evening',
    overviewIntro: 'What do you need to do today? Pick a task below or ask a question in your own words — in Sinhala, Tamil or English.',
    askAssistantBtn: 'Ask the assistant', calcFees: 'Calculate fees',
    actionNew: 'Ordinary, urgent, dual citizen', actionChild: 'Separate passport for under-16s',
    actionLost: 'Report, cancel and replace', actionAbroad: 'Apply through a Mission',
    goodToKnow: 'Good to know', importantPoints: 'Important points',
    headOfficeHours: 'Head Office hours', allOffices: 'All offices →', updated: 'Updated', viewSteps: 'View steps',
    passportChecked: 'Passport data checked 12 Nov 2026',

    // Assistant
    assistantHeadline: 'What do you need help with?',
    assistantIntro: "Describe your situation in Sinhala, Tamil or English. I only answer from verified official sources — if I'm not sure, I'll tell you who to call.",
    assistantFirstLoad: 'First question may take a little longer — loading a small on-device language model (one-time, then cached).',
    detected: 'Detected', clearMatch: 'Clear match', confirmTask: 'Please confirm this is your task',
    looksLikeYouWant: 'It looks like you want to:', openFullGuide: 'Open full guide & checklist', notQuite: 'Not quite? Try:',
    moreSteps: 'more steps', callHotline: 'Call 1962', askBtn: 'Ask',

    // Cases
    allCasesTab: 'All cases', filterCases: 'Filter cases…', noCasesMatch: 'No cases match. Try the assistant or call 1962.',

    // Case detail
    backToCases: 'All passport cases', caseWord: 'Case', factWhere: 'Where', factFee: 'Fee', factTime: 'Time',
    stepByStep: 'Step-by-step', tapStep: "Tap a step when you've done it",
    docsChecklist: 'Documents checklist', bringOriginals: 'Bring originals + photocopies',
    specialSituations: 'Special situations', done: 'done', of: 'of',
    resetProgress: 'Reset progress',
    notClearTitle: 'Not clear?', notClearBody: 'If anything is missing or unclear, the Department is the final authority.',
    sourceLabel: 'Official source', lastCheckedLabel: 'last checked',

    // Fees
    feesStep1: '1. Passport type', feesStep2: '2. Service', feesStep3: '3. Was a passport lost?', feesStep4: '4. Extra services',
    svcNormal: 'Normal · 30 days', svcUrgent: 'Urgent · same day', svcNone: 'No new passport',
    lostNo: 'No', lostWithin1: 'Within 1 year', lostAfter1: 'After 1 year',
    officialFeeTable: 'Official fee table', colPassport: 'Passport', colNormal: 'Normal', colUrgent: 'Urgent',
    colService: 'Service', colFee: 'Fee', colNote: 'Note',
    estimatedTotal: 'Estimated total', delivery: 'Delivery', nothingSelected: 'Nothing selected', validity: 'Validity',

    // Forms/Offices/Contacts
    allForms: 'All forms', inSriLanka: 'In Sri Lanka', overseas: 'Overseas',
    formsAlert: 'Downloaded forms should be laser printed on A4 paper. Forms are also free at the Head Office, Regional Offices, Divisional Secretariats and Overseas Missions.',
    officialDownloads: 'Official downloads page', source: 'Source', lastChecked: 'last checked',
    headOffice: 'Head Office', locationMap: 'Location map', regionalOffices: 'Regional offices',
    overseasFpYes: 'Overseas-passport fingerprints listed', overseasFpNo: 'Overseas fingerprints not listed — check first',
    workingHours: 'Working hours (weekdays)', colOffice: 'Office', colHours: 'Hours',
    officesWarning: 'The official page lists one-day hours for Regional Offices but also says one-day service is Head Office only. Call 1962 before travelling for an urgent application.',
    contactsOverseasNote: 'Overseas? Contact your nearest Sri Lankan Mission.', call: 'Call', email: 'Email',

    // Misc / 404
    comingSoonBody: 'We add a service only after every step is verified against the official source and tested against a human-verified answer key. Passport services are live now.',
    goToGuide: 'Go to passport guide', notFoundTitle: "This page doesn't exist.", backHome: 'Back home',

    // Passport illustration chips
    artFormReady: 'Form K 35 A ready', artSourceChecked: 'Official source · checked', artStep: 'Step 4 of 10',

    // Feedback widget
    feedbackBtn: 'Send feedback', feedbackTitle: 'How can we improve this?',
    feedbackSubtitle: 'Tell us what was confusing, wrong, or missing. We read every message.',
    feedbackNamePlaceholder: 'Your name (optional)',
    feedbackCat_helped: 'Steps helped', feedbackCat_wrong: 'Something was wrong', feedbackCat_other: 'Other',
    feedbackAnonymous: 'Anonymous',
    feedbackLabelName: 'Name', feedbackLabelCase: 'Case', feedbackLabelComment: 'Comment', feedbackLabelType: 'Type',
    reportIssueBtn: 'Something wrong with a step?', reportIssueTitle: 'Report a problem with this guide',
    reportIssueSubtitle: "Tell us which step is wrong or outdated. We'll get an email right away.",
    reportIssueCaseLabel: 'Which case is this about?',
    reportIssueNamePlaceholder: 'Your name',
    reportIssueEmailPlaceholder: 'Your email (so we can reply)',
    reportIssueProofLabel: 'Proof', reportIssueProofPlaceholder: 'e.g. "Receipt shows LKR 6,000" or a link to a document/photo',
    reportIssuePlaceholder: 'e.g. Step 3 says the fee is LKR 5,000 but the counter charged LKR 6,000…',
    reportIssueSubmit: 'Send report', reportIssueError: "Couldn't send — please try again or call 1962.",
    reportIssueThanksTitle: 'Report sent', reportIssueThanksBody: "Thanks — we've been emailed and will check this step.",
    feedbackPlaceholder: 'e.g. Step 6 was unclear about which counter to go to…',
    feedbackSubmit: 'Send feedback', feedbackSending: 'Sending…',
    feedbackThanksTitle: 'Thank you', feedbackThanksBody: 'Your feedback has been recorded and helps us improve this guide.',
    feedbackNavLabel: 'Feedback', feedbackListTitle: 'Recent feedback from everyone', feedbackListEmpty: 'No feedback yet — be the first.',
    close: 'Close',
  },

  si: {
    tagline: 'රජයේ සේවා, පැහැදිලිව',
    heroTitle: 'ඔබේ ගමන් බලපත්‍රය, පියවරෙන් පියවර.',
    heroSub: 'සිංහලෙන්, දෙමළෙන් හෝ ඉංග්‍රීසියෙන් අසන්න. නිල පියවර, ලේඛන සහ ගාස්තු — නිල මූලාශ්‍ර සබැඳිය සමඟ.',
    newPassport: 'නව ගමන් බලපත්‍රය', child: 'ළමා ගමන් බලපත්‍රය', lost: 'නැතිවූ ගමන් බලපත්‍රය', abroad: 'මම විදේශයක සිටිමි',
    getStarted: 'ආරම්භ කරන්න', notClear: 'පැහැදිලි නැද්ද? 1962 අමතන්න',
    askPlaceholder: 'උදා: මගේ ගමන් බලපත්‍රය නැති වුණා',

    navHow: 'මෙය ක්‍රියා කරන ආකාරය', navServices: 'සේවා',
    statCases: 'සත්‍යාපිත ගමන් බලපත්‍ර අවස්ථා', statLangs: 'භාෂා: සිං · த · EN', statForms: 'නිල පෝරම සිතියම්ගත කර ඇත', statHotline: 'හදිසි අංකය, එක් ස්පර්ශයකින්',
    footerTagline: 'ශ්‍රී ලංකාව සඳහා බහුභාෂා රාජ්‍ය සේවා මග පෙන්වන සහායකයෙකි. මෙය නිල රජයේ වෙබ් අඩවියක් නොවේ — සෑම විටම සබැඳි නිල මූලාශ්‍රය අනුගමනය කරන්න.',
    footerPassport: 'ගමන් බලපත්‍රය', footerHelp: 'උදව්', footerOfficial: 'නිල',
    footerAllCases: 'සියලු අවස්ථා', footerFeeCalc: 'ගාස්තු ගණකය', footerForms: 'පෝරම',
    footerHotline: 'හදිසි අංකය 1962', footerOffices: 'කාර්යාල සහ වේලාවන්', footerContacts: 'සම්බන්ධතා',
    footerMissions: 'විදේශ දූත මණ්ඩල',
    footerBottom: '© 2026 PublicHelp LK · පර්යේෂණ මූලාකෘතිය', footerChecked: 'ගමන් බලපත්‍ර දත්ත අවසන් වරට පරීක්ෂා කළේ 2026 නොවැම්බර් 12',

    howEyebrow: 'මෙය ක්‍රියා කරන ආකාරය', howTitle: 'ප්‍රශ්නයක සිට නිල ඊළඟ පියවරට — පියවර 5කින්',
    howBody: 'සෑම ගමන් බලපත්‍ර මාර්ගෝපදේශයකම ගොඩනගා ඇති යෝජිත පරිශීලක ගමන.',
    journeySteps: [
      { title: 'සැබෑ ජීවිත ප්‍රශ්නයක් අසන්න', text: 'සිංහල, දෙමළ හෝ ඉංග්‍රීසි — ඔබේම වචනවලින්.' },
      { title: 'ඉලක්කය සහ භාෂාව හඳුනාගන්න', text: 'ඔබ සම්පූර්ණ කිරීමට උත්සාහ කරන කාර්යය අපි හඳුනා ගනිමු.' },
      { title: 'නිල සාක්ෂි ලබාගන්න', text: 'නිල පිටුවල තහවුරු කළ විස්තර පමණක් භාවිතා වේ.' },
      { title: 'පැහැදිලි අනුපිළිවෙලක් ඉදිරිපත් කරන්න', text: 'අංකනය කළ පියවර, ලේඛන සහ ගාස්තු, අනුපිළිවෙලින්.' },
      { title: 'ආයතනයට සම්බන්ධ කරන්න', text: 'සෑම පියවරක්ම වගකිව යුතු දෙපාර්තමේන්තුව වෙත යොමු කරයි.' },
    ],
    stepWord: 'පියවර',
    safetyNote: 'ආරක්ෂණ රීතිය: නිල සාක්ෂි නොමැති හෝ අපැහැදිලි නම්, අපි එය පවසා වගකිව යුතු ආයතනය වෙත යොමු කරමු — කිසි විටෙකත් අනුමාන නොකරමු.',

    servicesEyebrow: 'සේවා', servicesTitle: 'ගමන් බලපත්‍ර වලින් ආරම්භ වේ. සෑම පොදු කාර්යයක් සඳහාම වර්ධනය වේ.',
    servicesBody: 'මූලික විෂය පථය: පොදු රජයේ-සේවා කාර්යයන් 10–20ක්, එක් එක් මනුෂ්‍ය-සත්‍යාපිත පිළිතුරු යතුරකට එරෙහිව පරීක්ෂා කර ඇත.',
    services: [
      { title: 'ගමන් බලපත්‍ර සේවා', text: 'සත්‍යාපිත අවස්ථා 15ක්: නව, හදිසි, ළමා, නැතිවූ, විදේශ, සංශෝධන සහ තවත්.', live: true },
      { title: 'උප්පැන්න සහතික පිටපත', text: 'රෙජිස්ට්‍රාර් ජනරාල්ගෙන් සහතික කළ පිටපතක් ඇණවුම් කරන්න.' },
      { title: 'ජාතික හැඳුනුම්පත', text: 'පළමු NIC, ප්‍රතිස්ථාපනය සහ නිවැරදි කිරීම්.' },
      { title: 'රියදුරු බලපත්‍රය', text: 'ඉගෙනුම් බලපත්‍ර, අලුත් කිරීම් සහ ජාත්‍යන්තර බලපත්‍ර.' },
      { title: 'පොලිස් නිශ්චිත සහතිකය', text: 'විදේශ රැකියා සහ සංක්‍රමණය සඳහා සහතික.' },
      { title: 'විවාහ ලියාපදිංචිය', text: 'විවාහයක් ලියාපදිංචි කිරීම සහ පිටපත් ලබාගැනීම.' },
    ],
    liveTag: '● සජීවී', comingSoon: 'ළඟදීම', openGuide: 'මාර්ගෝපදේශය විවෘත කරන්න',

    ctaTitle: 'ඔබේ ගමන් බලපත්‍රය සකස් කිරීමට සූදානම්ද?', ctaBody: 'ගිණුමක් අවශ්‍ය නැත — මාර්ගෝපදේශය බලන්න, ලේඛන සලකුණු කරන්න සහ ගාස්තු ගණනය කරන්න.',

    navMain: 'ප්‍රධාන', navPassportGroup: 'ගමන් බලපත්‍ර සේවා', navOtherGroup: 'අනෙකුත් සේවා',
    navOverview: 'දළ විශ්ලේෂණය', navAssistant: 'සහායකගෙන් අසන්න', navGuide: 'ගමන් බලපත්‍ර මාර්ගෝපදේශය',
    navFees: 'ගාස්තු ගණකය', navForms: 'පෝරම සහ බාගත කිරීම්', navOffices: 'කාර්යාල සහ වේලාවන්', navContacts: 'සම්බන්ධතා',
    navBirth: 'උප්පැන්න සහතිකය', navNic: 'ජාතික හැඳුනුම්පත (NIC)', navDriving: 'රියදුරු බලපත්‍රය', navPolice: 'පොලිස් නිශ්චිත සහතිකය',
    soon: 'ළඟදීම',
    topSearchPlaceholder: 'ඕනෑම දෙයක් අසන්න… උදා: බබාගේ ගමන් බලපත්‍රය',

    goodMorning: 'සුබ උදෑසනක්', goodAfternoon: 'සුබ දහවලක්', goodEvening: 'සුබ සැන්දෑවක්',
    overviewIntro: 'ඔබට අද කුමක් කිරීමට අවශ්‍යද? පහත කාර්යයක් තෝරන්න හෝ ඔබේම වචනවලින් ප්‍රශ්නයක් අසන්න — සිංහල, දෙමළ හෝ ඉංග්‍රීසි භාෂාවෙන්.',
    askAssistantBtn: 'සහායකගෙන් අසන්න', calcFees: 'ගාස්තු ගණනය කරන්න',
    actionNew: 'සාමාන්‍ය, හදිසි, ද්විත්ව පුරවැසි', actionChild: 'අවුරුදු 16ට අඩු අයට වෙනම ගමන් බලපත්‍රය',
    actionLost: 'වාර්තා කර, අවලංගු කර, ප්‍රතිස්ථාපනය කරන්න', actionAbroad: 'දූත මණ්ඩලයක් හරහා අයදුම් කරන්න',
    goodToKnow: 'දැන ගැනීම වටී', importantPoints: 'වැදගත් කරුණු',
    headOfficeHours: 'ප්‍රධාන කාර්යාලයේ වේලාවන්', allOffices: 'සියලු කාර්යාල →', updated: 'යාවත්කාලීන කළේ', viewSteps: 'පියවර බලන්න',
    passportChecked: 'ගමන් බලපත්‍ර දත්ත 2026 නොවැ 12 දින පරීක්ෂා කරන ලදී',

    assistantHeadline: 'ඔබට උදව් අවශ්‍ය කුමක්ද?',
    assistantIntro: 'ඔබේ තත්ත්වය සිංහල, දෙමළ හෝ ඉංග්‍රීසි භාෂාවෙන් විස්තර කරන්න. මම පිළිතුරු දෙන්නේ සත්‍යාපිත නිල මූලාශ්‍රවලින් පමණි — මට විශ්වාස නැත්නම්, කාට අමතන්නදැයි මම කියමි.',
    assistantFirstLoad: 'පළමු ප්‍රශ්නයට ටිකක් වැඩි කාලයක් ගතවිය හැක — කුඩා භාෂා ආකෘතියක් පූරණය වෙමින් (එක් වරක්, පසුව කෑෂ් වේ).',
    detected: 'හඳුනාගත්', clearMatch: 'පැහැදිලි ගැලපීමක්', confirmTask: 'මෙය ඔබේ කාර්යය බව තහවුරු කරන්න',
    looksLikeYouWant: 'ඔබට අවශ්‍ය බව පෙනෙන්නේ:', openFullGuide: 'සම්පූර්ණ මාර්ගෝපදේශය සහ ලැයිස්තුව විවෘත කරන්න', notQuite: 'හරියටම නැද්ද? උත්සාහ කරන්න:',
    moreSteps: 'තවත් පියවර', callHotline: '1962 අමතන්න', askBtn: 'අසන්න',

    allCasesTab: 'සියලු අවස්ථා', filterCases: 'අවස්ථා පෙරහන් කරන්න…', noCasesMatch: 'අවස්ථා නොගැලපේ. සහායකයා උත්සාහ කරන්න හෝ 1962 අමතන්න.',

    backToCases: 'සියලු ගමන් බලපත්‍ර අවස්ථා', caseWord: 'අවස්ථාව', factWhere: 'කොහේ', factFee: 'ගාස්තුව', factTime: 'කාලය',
    stepByStep: 'පියවරෙන් පියවර', tapStep: 'ඔබ කළ පසු පියවරක් ස්පර්ශ කරන්න',
    docsChecklist: 'ලේඛන ලැයිස්තුව', bringOriginals: 'මුල් පිටපත් + ජායා පිටපත් ගෙන එන්න',
    specialSituations: 'විශේෂ තත්ත්වයන්', done: 'අවසන්', of: '/',
    resetProgress: 'ප්‍රගතිය යළි පිහිටුවන්න',
    notClearTitle: 'පැහැදිලි නැද්ද?', notClearBody: 'යමක් අස්ථානගත හෝ අපැහැදිලි නම්, දෙපාර්තමේන්තුව අවසන් බලධාරියා වේ.',
    sourceLabel: 'නිල මූලාශ්‍රය', lastCheckedLabel: 'අවසන් පරීක්ෂාව',

    feesStep1: '1. ගමන් බලපත්‍ර වර්ගය', feesStep2: '2. සේවාව', feesStep3: '3. ගමන් බලපත්‍රයක් නැති වී තිබේද?', feesStep4: '4. අමතර සේවා',
    svcNormal: 'සාමාන්‍ය · දින 30', svcUrgent: 'හදිසි · එදිනම', svcNone: 'නව ගමන් බලපත්‍රයක් නැත',
    lostNo: 'නැත', lostWithin1: 'වසර 1ක් ඇතුළත', lostAfter1: 'වසර 1කට පසු',
    officialFeeTable: 'නිල ගාස්තු වගුව', colPassport: 'ගමන් බලපත්‍රය', colNormal: 'සාමාන්‍ය', colUrgent: 'හදිසි',
    colService: 'සේවාව', colFee: 'ගාස්තුව', colNote: 'සටහන',
    estimatedTotal: 'ඇස්තමේන්තුගත එකතුව', delivery: 'භාරදීම', nothingSelected: 'කිසිවක් තෝරා නැත', validity: 'වලංගුභාවය',

    allForms: 'සියලු පෝරම', inSriLanka: 'ශ්‍රී ලංකාවේ', overseas: 'විදේශගතව',
    formsAlert: 'බාගත කළ පෝරම A4 කඩදාසි මත ලේසර් මුද්‍රණය කළ යුතුය. ප්‍රධාන කාර්යාලයේ, ප්‍රාදේශීය කාර්යාලවල, ප්‍රාදේශීය ලේකම් කාර්යාලවල සහ විදේශ දූත මණ්ඩලවල ද පෝරම නොමිලේ ලබාගත හැක.',
    officialDownloads: 'නිල බාගත කිරීම් පිටුව', source: 'මූලාශ්‍රය', lastChecked: 'අවසන් පරීක්ෂාව',
    headOffice: 'ප්‍රධාන කාර්යාලය', locationMap: 'ස්ථාන සිතියම', regionalOffices: 'ප්‍රාදේශීය කාර්යාල',
    overseasFpYes: 'විදේශ-ගමන් බලපත්‍ර ඇඟිලි සලකුණු ලැයිස්තුගත කර ඇත', overseasFpNo: 'විදේශ ඇඟිලි සලකුණු ලැයිස්තුගත කර නැත — පළමුව පරීක්ෂා කරන්න',
    workingHours: 'වැඩ කරන වේලාවන් (සතියේ දින)', colOffice: 'කාර්යාලය', colHours: 'වේලාවන්',
    officesWarning: 'නිල පිටුවේ ප්‍රාදේශීය කාර්යාල සඳහා එක්දින වේලාවන් ලැයිස්තුගත කර ඇතත්, එක්දින සේවාව ප්‍රධාන කාර්යාලයට පමණක් බවද සඳහන් කරයි. හදිසි අයදුම්පතක් සඳහා යාමට පෙර 1962 අමතන්න.',
    contactsOverseasNote: 'විදේශගතද? ළඟම ඇති ශ්‍රී ලංකා දූත මණ්ඩලය අමතන්න.', call: 'අමතන්න', email: 'විද්‍යුත් තැපෑල',

    comingSoonBody: 'සෑම පියවරක්ම නිල මූලාශ්‍රයට එරෙහිව තහවුරු කර මනුෂ්‍ය-සත්‍යාපිත පිළිතුරු යතුරකට එරෙහිව පරීක්ෂා කළ පසුව පමණක් අපි සේවාවක් එකතු කරමු. ගමන් බලපත්‍ර සේවා දැන් සජීවීව ඇත.',
    goToGuide: 'ගමන් බලපත්‍ර මාර්ගෝපදේශයට යන්න', notFoundTitle: 'මෙම පිටුව නොපවතී.', backHome: 'මුල් පිටුවට',

    artFormReady: 'K 35 A පෝරමය සූදානම්', artSourceChecked: 'නිල මූලාශ්‍රය · පරීක්ෂා කළා', artStep: 'පියවර 4/10',

    feedbackBtn: 'ප්‍රතිචාර එවන්න', feedbackTitle: 'මෙය වඩාත් හොඳ කළ හැක්කේ කෙසේද?',
    feedbackSubtitle: 'අපැහැදිලි, වැරදි හෝ අතුරුදහන් වූ දේ අපට කියන්න. අපි සෑම පණිවිඩයක්ම කියවමු.',
    feedbackNamePlaceholder: 'ඔබේ නම (අත්‍යවශ්‍ය නොවේ)',
    feedbackCat_helped: 'පියවර උපකාරී විය', feedbackCat_wrong: 'යමක් වැරදි විය', feedbackCat_other: 'වෙනත්',
    feedbackAnonymous: 'නිර්නාමික',
    feedbackLabelName: 'නම', feedbackLabelCase: 'අවස්ථාව', feedbackLabelComment: 'අදහස', feedbackLabelType: 'වර්ගය',
    reportIssueBtn: 'පියවරක වැරැද්දක් තිබේද?', reportIssueTitle: 'මෙම මාර්ගෝපදේශයේ ගැටලුවක් වාර්තා කරන්න',
    reportIssueSubtitle: 'වැරදි හෝ පැරණි වූ පියවර කුමක්දැයි අපට කියන්න. අපට ක්ෂණිකව විද්‍යුත් තැපෑලක් ලැබෙනු ඇත.',
    reportIssueCaseLabel: 'මෙය කුමන අවස්ථාව ගැනද?',
    reportIssueNamePlaceholder: 'ඔබේ නම',
    reportIssueEmailPlaceholder: 'ඔබේ විද්‍යුත් තැපෑල (පිළිතුරු දීමට)',
    reportIssueProofLabel: 'සාක්ෂි', reportIssueProofPlaceholder: 'උදා: "රිසිට්පතේ LKR 6,000 පෙන්වයි" හෝ ලේඛනයක්/ඡායාරූපයක් වෙත සබැඳියක්',
    reportIssuePlaceholder: 'උදා: පියවර 3 LKR 5,000 ගාස්තුව යැයි කියයි, නමුත් කවුන්ටරයේ LKR 6,000 අය කළා…',
    reportIssueSubmit: 'වාර්තාව එවන්න', reportIssueError: 'යැවීමට නොහැකි විය — නැවත උත්සාහ කරන්න හෝ 1962 අමතන්න.',
    reportIssueThanksTitle: 'වාර්තාව එවන ලදී', reportIssueThanksBody: 'ස්තූතියි — අපට විද්‍යුත් තැපෑලෙන් දැනුම් දී ඇත, අපි මෙම පියවර පරීක්ෂා කරන්නෙමු.',
    feedbackPlaceholder: 'උදා: 6 වන පියවරේ කවුන්ටරය කුමක්ද යන්න අපැහැදිලි විය…',
    feedbackSubmit: 'ප්‍රතිචාර එවන්න', feedbackSending: 'එවමින්…',
    feedbackThanksTitle: 'ස්තූතියි', feedbackThanksBody: 'ඔබේ ප්‍රතිචාරය ලේඛනගත කර ඇත, එය මෙම මාර්ගෝපදේශය වැඩිදියුණු කිරීමට උපකාරී වේ.',
    feedbackNavLabel: 'ප්‍රතිචාර', feedbackListTitle: 'සැමගේ මෑත ප්‍රතිචාර', feedbackListEmpty: 'තවම ප්‍රතිචාර නැත — පළමුවැන්නා වන්න.',
    close: 'වසන්න',
  },

  ta: {
    tagline: 'அரச சேவைகள், தெளிவாக',
    heroTitle: 'உங்கள் கடவுச்சீட்டு, படிப்படியாக.',
    heroSub: 'சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் கேளுங்கள். அதிகாரபூர்வ படிகள், ஆவணங்கள், கட்டணங்கள் — மூல இணைப்புடன்.',
    newPassport: 'புதிய கடவுச்சீட்டு', child: 'குழந்தை கடவுச்சீட்டு', lost: 'தொலைந்த கடவுச்சீட்டு', abroad: 'நான் வெளிநாட்டில் இருக்கிறேன்',
    getStarted: 'தொடங்குங்கள்', notClear: 'தெளிவில்லையா? 1962 ஐ அழைக்கவும்',
    askPlaceholder: 'உ.தா: எனது கடவுச்சீட்டு தொலைந்துவிட்டது',

    navHow: 'இது எவ்வாறு செயல்படுகிறது', navServices: 'சேவைகள்',
    statCases: 'சரிபார்க்கப்பட்ட கடவுச்சீட்டு வழக்குகள்', statLangs: 'மொழிகள்: සිං · த · EN', statForms: 'அதிகாரபூர்வ படிவங்கள் வரைபடமாக்கப்பட்டன', statHotline: 'அவசர எண், ஒரே தொடுதலில்',
    footerTagline: 'இலங்கைக்கான பல்மொழி அரச சேவை வழிகாட்டி உதவியாளர். இது அதிகாரபூர்வ அரசாங்க இணையதளம் அல்ல — எப்போதும் இணைக்கப்பட்ட அதிகாரபூர்வ மூலத்தைப் பின்பற்றவும்.',
    footerPassport: 'கடவுச்சீட்டு', footerHelp: 'உதவி', footerOfficial: 'அதிகாரபூர்வ',
    footerAllCases: 'அனைத்து வழக்குகளும்', footerFeeCalc: 'கட்டண கணிப்பான்', footerForms: 'படிவங்கள்',
    footerHotline: 'அவசர எண் 1962', footerOffices: 'அலுவலகங்கள் & நேரங்கள்', footerContacts: 'தொடர்புகள்',
    footerMissions: 'வெளிநாட்டு தூதரகங்கள்',
    footerBottom: '© 2026 PublicHelp LK · ஆராய்ச்சி முன்மாதிரி', footerChecked: 'கடவுச்சீட்டு தரவு கடைசியாக சரிபார்க்கப்பட்டது 12 நவம்பர் 2026',

    howEyebrow: 'இது எவ்வாறு செயல்படுகிறது', howTitle: 'ஒரு கேள்வியிலிருந்து அதிகாரபூர்வ அடுத்த படி வரை — 5 நகர்வுகளில்',
    howBody: 'ஒவ்வொரு கடவுச்சீட்டு வழிகாட்டியிலும் கட்டமைக்கப்பட்ட முன்மொழியப்பட்ட பயனர் பயணம்.',
    journeySteps: [
      { title: 'ஒரு உண்மையான வாழ்க்கை கேள்வியைக் கேளுங்கள்', text: 'சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் — உங்கள் சொந்த வார்த்தைகளில்.' },
      { title: 'இலக்கு & மொழியைக் கண்டறியவும்', text: 'நீங்கள் முடிக்க முயற்சிக்கும் பணியை நாங்கள் அடையாளம் காண்கிறோம்.' },
      { title: 'அதிகாரபூர்வ ஆதாரத்தைப் பெறுங்கள்', text: 'அதிகாரபூர்வ பக்கங்களில் உறுதிப்படுத்தப்பட்ட விவரங்கள் மட்டுமே பயன்படுத்தப்படும்.' },
      { title: 'தெளிவான வரிசையை வழங்குங்கள்', text: 'எண்ணிடப்பட்ட படிகள், ஆவணங்கள் மற்றும் கட்டணங்கள், வரிசையாக.' },
      { title: 'நிறுவனத்துடன் இணைக்கவும்', text: 'ஒவ்வொரு படியும் பொறுப்பான துறையை சுட்டிக்காட்டுகிறது.' },
    ],
    stepWord: 'படி',
    safetyNote: 'பாதுகாப்பு விதி: அதிகாரபூர்வ ஆதாரம் இல்லாவிட்டாலோ அல்லது தெளிவில்லாவிட்டாலோ, நாங்கள் அதைக் கூறி பொறுப்பான நிறுவனத்திற்கு வழிகாட்டுவோம் — ஒருபோதும் யூகிக்க மாட்டோம்.',

    servicesEyebrow: 'சேவைகள்', servicesTitle: 'கடவுச்சீட்டுகளில் தொடங்குகிறது. ஒவ்வொரு பொதுவான பணிக்கும் வளர்கிறது.',
    servicesBody: 'ஆரம்ப நோக்கம்: 10–20 பொதுவான அரசு-சேவை பணிகள், ஒவ்வொன்றும் மனித-சரிபார்க்கப்பட்ட பதில் திறவுகோலுக்கு எதிராக சோதிக்கப்பட்டது.',
    services: [
      { title: 'கடவுச்சீட்டு சேவைகள்', text: '15 சரிபார்க்கப்பட்ட வழக்குகள்: புதிய, அவசர, குழந்தை, தொலைந்த, வெளிநாட்டு, திருத்தங்கள் மற்றும் பல.', live: true },
      { title: 'பிறப்பு சான்றிதழ் நகல்', text: 'பதிவாளர் ஜெனரலிடமிருந்து சான்றளிக்கப்பட்ட நகலை ஆர்டர் செய்யுங்கள்.' },
      { title: 'தேசிய அடையாள அட்டை', text: 'முதல் NIC, மாற்றீடு மற்றும் திருத்தங்கள்.' },
      { title: 'ஓட்டுநர் உரிமம்', text: 'கற்றல் உரிமங்கள், புதுப்பித்தல்கள் மற்றும் சர்வதேச உரிமங்கள்.' },
      { title: 'போலீஸ் தெளிவு சான்றிதழ்', text: 'வெளிநாட்டு வேலைவாய்ப்பு மற்றும் குடியேற்றத்திற்கான சான்றிதழ்கள்.' },
      { title: 'திருமண பதிவு', text: 'திருமணத்தைப் பதிவு செய்தல் மற்றும் நகல்களைப் பெறுதல்.' },
    ],
    liveTag: '● செயலில்', comingSoon: 'விரைவில்', openGuide: 'வழிகாட்டியைத் திற',

    ctaTitle: 'உங்கள் கடவுச்சீட்டை சரிசெய்ய தயாரா?', ctaBody: 'கணக்கு தேவையில்லை — வழிகாட்டியைப் பார்க்கவும், ஆவணங்களை குறியிடவும், கட்டணங்களை கணக்கிடவும்.',

    navMain: 'முதன்மை', navPassportGroup: 'கடவுச்சீட்டு சேவைகள்', navOtherGroup: 'மற்ற சேவைகள்',
    navOverview: 'மேலோட்டம்', navAssistant: 'உதவியாளரிடம் கேளுங்கள்', navGuide: 'கடவுச்சீட்டு வழிகாட்டி',
    navFees: 'கட்டண கணிப்பான்', navForms: 'படிவங்கள் & பதிவிறக்கங்கள்', navOffices: 'அலுவலகங்கள் & நேரங்கள்', navContacts: 'தொடர்புகள்',
    navBirth: 'பிறப்பு சான்றிதழ்', navNic: 'தேசிய அடையாள அட்டை (NIC)', navDriving: 'ஓட்டுநர் உரிமம்', navPolice: 'போலீஸ் தெளிவு சான்றிதழ்',
    soon: 'விரைவில்',
    topSearchPlaceholder: 'எதையும் கேளுங்கள்… உ.தா: எனது குழந்தைக்கு கடவுச்சீட்டு',

    goodMorning: 'காலை வணக்கம்', goodAfternoon: 'மதிய வணக்கம்', goodEvening: 'மாலை வணக்கம்',
    overviewIntro: 'இன்று நீங்கள் என்ன செய்ய வேண்டும்? கீழே ஒரு பணியைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் சொந்த வார்த்தைகளில் ஒரு கேள்வியைக் கேளுங்கள் — சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில்.',
    askAssistantBtn: 'உதவியாளரிடம் கேளுங்கள்', calcFees: 'கட்டணங்களை கணக்கிடுங்கள்',
    actionNew: 'சாதாரண, அவசர, இரட்டை குடியுரிமை', actionChild: '16 வயதுக்குட்பட்டவர்களுக்கு தனி கடவுச்சீட்டு',
    actionLost: 'புகாரளித்து, ரத்து செய்து, மாற்றவும்', actionAbroad: 'தூதரகம் மூலம் விண்ணப்பிக்கவும்',
    goodToKnow: 'தெரிந்துகொள்ள வேண்டியவை', importantPoints: 'முக்கிய குறிப்புகள்',
    headOfficeHours: 'தலைமை அலுவலக நேரங்கள்', allOffices: 'அனைத்து அலுவலகங்களும் →', updated: 'புதுப்பிக்கப்பட்டது', viewSteps: 'படிகளைக் காண்க',
    passportChecked: 'கடவுச்சீட்டு தரவு 12 நவ 2026 அன்று சரிபார்க்கப்பட்டது',

    assistantHeadline: 'உங்களுக்கு என்ன உதவி தேவை?',
    assistantIntro: 'உங்கள் சூழ்நிலையை சிங்களம், தமிழ் அல்லது ஆங்கிலத்தில் விவரிக்கவும். நான் சரிபார்க்கப்பட்ட அதிகாரபூர்வ மூலங்களிலிருந்து மட்டுமே பதிலளிக்கிறேன் — எனக்கு உறுதியில்லை என்றால், யாரை அழைக்க வேண்டும் என்று சொல்கிறேன்.',
    assistantFirstLoad: 'முதல் கேள்விக்கு சற்று அதிக நேரம் ஆகலாம் — ஒரு சிறிய மொழி மாதிரி ஏற்றப்படுகிறது (ஒரு முறை, பின்னர் சேமிக்கப்படும்).',
    detected: 'கண்டறியப்பட்டது', clearMatch: 'தெளிவான பொருத்தம்', confirmTask: 'இது உங்கள் பணி என்பதை உறுதிப்படுத்தவும்',
    looksLikeYouWant: 'உங்களுக்கு தேவை என்று தெரிகிறது:', openFullGuide: 'முழு வழிகாட்டி & சரிபார்ப்பு பட்டியலைத் திற', notQuite: 'சரியில்லையா? முயற்சிக்கவும்:',
    moreSteps: 'மேலும் படிகள்', callHotline: '1962 ஐ அழைக்கவும்', askBtn: 'கேள்',

    allCasesTab: 'அனைத்து வழக்குகளும்', filterCases: 'வழக்குகளை வடிகட்டுங்கள்…', noCasesMatch: 'வழக்குகள் பொருந்தவில்லை. உதவியாளரை முயற்சிக்கவும் அல்லது 1962 ஐ அழைக்கவும்.',

    backToCases: 'அனைத்து கடவுச்சீட்டு வழக்குகளும்', caseWord: 'வழக்கு', factWhere: 'எங்கே', factFee: 'கட்டணம்', factTime: 'நேரம்',
    stepByStep: 'படிப்படியாக', tapStep: 'நீங்கள் செய்தவுடன் ஒரு படியைத் தட்டவும்',
    docsChecklist: 'ஆவண சரிபார்ப்பு பட்டியல்', bringOriginals: 'மூலப் பிரதிகள் + நகல்களைக் கொண்டு வாருங்கள்',
    specialSituations: 'சிறப்பு சூழ்நிலைகள்', done: 'முடிந்தது', of: '/',
    resetProgress: 'முன்னேற்றத்தை மீட்டமை',
    notClearTitle: 'தெளிவில்லையா?', notClearBody: 'ஏதேனும் விடுபட்டோ தெளிவில்லாமலோ இருந்தால், துறையே இறுதி அதிகாரம்.',
    sourceLabel: 'அதிகாரபூர்வ மூலம்', lastCheckedLabel: 'கடைசியாக சரிபார்க்கப்பட்டது',

    feesStep1: '1. கடவுச்சீட்டு வகை', feesStep2: '2. சேவை', feesStep3: '3. கடவுச்சீட்டு தொலைந்ததா?', feesStep4: '4. கூடுதல் சேவைகள்',
    svcNormal: 'சாதாரணம் · 30 நாட்கள்', svcUrgent: 'அவசரம் · அதே நாள்', svcNone: 'புதிய கடவுச்சீட்டு இல்லை',
    lostNo: 'இல்லை', lostWithin1: '1 வருடத்திற்குள்', lostAfter1: '1 வருடத்திற்குப் பிறகு',
    officialFeeTable: 'அதிகாரபூர்வ கட்டண அட்டவணை', colPassport: 'கடவுச்சீட்டு', colNormal: 'சாதாரணம்', colUrgent: 'அவசரம்',
    colService: 'சேவை', colFee: 'கட்டணம்', colNote: 'குறிப்பு',
    estimatedTotal: 'மதிப்பிடப்பட்ட மொத்தம்', delivery: 'வழங்கல்', nothingSelected: 'எதுவும் தேர்ந்தெடுக்கப்படவில்லை', validity: 'செல்லுபடியாகும் தன்மை',

    allForms: 'அனைத்து படிவங்களும்', inSriLanka: 'இலங்கையில்', overseas: 'வெளிநாட்டில்',
    formsAlert: 'பதிவிறக்கம் செய்யப்பட்ட படிவங்கள் A4 காகிதத்தில் லேசர் அச்சிடப்பட வேண்டும். தலைமை அலுவலகம், மாகாண அலுவலகங்கள், பிரிவு செயலகங்கள் மற்றும் வெளிநாட்டு தூதரகங்களிலும் படிவங்கள் இலவசமாக கிடைக்கும்.',
    officialDownloads: 'அதிகாரபூர்வ பதிவிறக்க பக்கம்', source: 'மூலம்', lastChecked: 'கடைசியாக சரிபார்க்கப்பட்டது',
    headOffice: 'தலைமை அலுவலகம்', locationMap: 'இருப்பிட வரைபடம்', regionalOffices: 'மாகாண அலுவலகங்கள்',
    overseasFpYes: 'வெளிநாட்டு-கடவுச்சீட்டு விரல்ரேகைகள் பட்டியலிடப்பட்டுள்ளன', overseasFpNo: 'வெளிநாட்டு விரல்ரேகைகள் பட்டியலிடப்படவில்லை — முதலில் சரிபார்க்கவும்',
    workingHours: 'வேலை நேரங்கள் (வார நாட்களில்)', colOffice: 'அலுவலகம்', colHours: 'நேரங்கள்',
    officesWarning: 'அதிகாரபூர்வ பக்கம் மாகாண அலுவலகங்களுக்கான ஒரு நாள் நேரங்களை பட்டியலிடுகிறது, ஆனால் ஒரு நாள் சேவை தலைமை அலுவலகத்திற்கு மட்டுமே என்றும் கூறுகிறது. அவசர விண்ணப்பத்திற்கு பயணிக்கும் முன் 1962 ஐ அழைக்கவும்.',
    contactsOverseasNote: 'வெளிநாட்டிலா? உங்களுக்கு அருகிலுள்ள இலங்கை தூதரகத்தை தொடர்பு கொள்ளவும்.', call: 'அழைக்கவும்', email: 'மின்னஞ்சல்',

    comingSoonBody: 'ஒவ்வொரு படியும் அதிகாரபூர்வ மூலத்திற்கு எதிராக சரிபார்க்கப்பட்டு, மனித-சரிபார்க்கப்பட்ட பதில் திறவுகோலுக்கு எதிராக சோதிக்கப்பட்ட பிறகே நாங்கள் ஒரு சேவையைச் சேர்க்கிறோம். கடவுச்சீட்டு சேவைகள் இப்போது செயலில் உள்ளன.',
    goToGuide: 'கடவுச்சீட்டு வழிகாட்டிக்குச் செல்லவும்', notFoundTitle: 'இந்தப் பக்கம் இல்லை.', backHome: 'முகப்புக்குத் திரும்பு',

    artFormReady: 'K 35 A படிவம் தயார்', artSourceChecked: 'அதிகாரபூர்வ மூலம் · சரிபார்க்கப்பட்டது', artStep: 'படி 4/10',

    feedbackBtn: 'கருத்து அனுப்பவும்', feedbackTitle: 'இதை எப்படி மேம்படுத்தலாம்?',
    feedbackSubtitle: 'குழப்பமாக, தவறாக அல்லது விடுபட்டதாக இருந்ததை எங்களுக்குக் கூறுங்கள். நாங்கள் ஒவ்வொரு செய்தியையும் படிக்கிறோம்.',
    feedbackNamePlaceholder: 'உங்கள் பெயர் (விருப்பத்தேர்வு)',
    feedbackCat_helped: 'படிகள் உதவின', feedbackCat_wrong: 'ஏதோ தவறாக இருந்தது', feedbackCat_other: 'மற்றவை',
    feedbackAnonymous: 'அநாமதேயர்',
    feedbackLabelName: 'பெயர்', feedbackLabelCase: 'வழக்கு', feedbackLabelComment: 'கருத்து', feedbackLabelType: 'வகை',
    reportIssueBtn: 'படியில் ஏதாவது தவறா?', reportIssueTitle: 'இந்த வழிகாட்டியில் உள்ள சிக்கலைப் புகாரளிக்கவும்',
    reportIssueSubtitle: 'எந்தப் படி தவறாக அல்லது காலாவதியாக உள்ளது என்று எங்களுக்குக் கூறுங்கள். உடனே எங்களுக்கு மின்னஞ்சல் வரும்.',
    reportIssueCaseLabel: 'இது எந்த வழக்கு பற்றியது?',
    reportIssueNamePlaceholder: 'உங்கள் பெயர்',
    reportIssueEmailPlaceholder: 'உங்கள் மின்னஞ்சல் (பதிலளிக்க)',
    reportIssueProofLabel: 'ஆதாரம்', reportIssueProofPlaceholder: 'உ.தா: "ரசீது LKR 6,000 காட்டுகிறது" அல்லது ஆவணம்/புகைப்படத்திற்கான இணைப்பு',
    reportIssuePlaceholder: 'உ.தா: படி 3 கட்டணம் LKR 5,000 எனக் கூறுகிறது, ஆனால் கவுண்டரில் LKR 6,000 வசூலித்தனர்…',
    reportIssueSubmit: 'புகாரை அனுப்பவும்', reportIssueError: 'அனுப்ப முடியவில்லை — மீண்டும் முயற்சிக்கவும் அல்லது 1962 ஐ அழைக்கவும்.',
    reportIssueThanksTitle: 'புகார் அனுப்பப்பட்டது', reportIssueThanksBody: 'நன்றி — எங்களுக்கு மின்னஞ்சல் அனுப்பப்பட்டது, இந்தப் படியை நாங்கள் சரிபார்ப்போம்.',
    feedbackPlaceholder: 'உ.தா: படி 6 இல் எந்த கவுண்டருக்குச் செல்ல வேண்டும் என்பது தெளிவாக இல்லை…',
    feedbackSubmit: 'கருத்து அனுப்பவும்', feedbackSending: 'அனுப்புகிறது…',
    feedbackThanksTitle: 'நன்றி', feedbackThanksBody: 'உங்கள் கருத்து பதிவு செய்யப்பட்டுள்ளது, இது இந்த வழிகாட்டியை மேம்படுத்த உதவுகிறது.',
    feedbackNavLabel: 'பின்னூட்டம்', feedbackListTitle: 'அனைவரின் சமீபத்திய கருத்துகள்', feedbackListEmpty: 'இன்னும் கருத்து இல்லை — முதலில் இருங்கள்.',
    close: 'மூடு',
  },
};

export const LANGS = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'si', label: 'සිංහල', short: 'සිං' },
  { code: 'ta', label: 'தமிழ்', short: 'த' },
];

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('phlk_lang') || 'en'; } catch { return 'en'; }
  });
  useEffect(() => {
    try { localStorage.setItem('phlk_lang', lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;
  }, [lang]);
  const t = (key) => STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
