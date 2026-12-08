import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase.js';
import { cases, sources, LAST_CHECKED } from '../data/passport.js';
import { localizeCase } from './localize.js';
import { classifyQuestion } from './hfClassifier.js';

// Task-oriented guidance (proposal steps 1-5):
// 1 ask a real-life question -> 2 detect goal + language -> 3 retrieve official evidence
// -> 4 present a clear sequence -> 5 link to the responsible agency.
// A multilingual sentence-embedding model running in the browser (see
// hfClassifier.js) judges which known case the question is closest to in
// meaning; it never writes the answer itself. If the model fails to load/run,
// this falls back to the rule-based keyword matcher below so the assistant
// still works.
const HIGH_CONF = 0.65;
const LOW_CONF = 0.45;

function detectLanguage(text) {
  if (/[඀-෿]/.test(text)) return 'si';
  if (/[஀-௿]/.test(text)) return 'ta';
  return 'en';
}

// Concept words in Sinhala and Tamil, mapped onto English signal words.
const CONCEPTS = {
  lost: ['lost', 'stolen', 'missing', 'නැති', 'සොරකම්', 'தொலை', 'திருட'],
  abroad: [
    'abroad', 'overseas', 'embassy', 'consulate', 'high commission', 'mission', 'outside sri lanka', 'foreign country',
    'dubai', 'uae', 'abu dhabi', 'qatar', 'doha', 'kuwait', 'saudi', 'riyadh', 'oman', 'bahrain', 'jordan', 'israel', 'maldives',
    'india', 'singapore', 'malaysia', 'japan', 'korea', 'australia', 'new zealand', 'canada', 'usa', 'america',
    'uk', 'london', 'england', 'italy', 'france', 'germany', 'cyprus', 'romania', 'poland',
    'විදේශ', 'තානාපති', 'ඩුබායි', 'කටාර්', 'කුවේට්', 'වෙනත් රට', 'வெளிநாடு', 'தூதரக', 'துபா', 'கட்டார்', 'குவைத்',
  ],
  child: ['child', 'baby', 'son', 'daughter', 'kid', 'minor', 'ළමා', 'දරුව', 'බබා', 'குழந்தை', 'மகன்', 'மகள்'],
  urgent: ['urgent', 'same day', 'one day', 'one-day', 'today', 'tomorrow', 'quick', 'fast', 'හදිසි', 'அவசர'],
  new: ['new', 'renew', 'expired', 'first passport', 'අලුත්', 'නව', 'අලුත් කිරීම', 'புதிய', 'புதுப்பி'],
  amend: ['change', 'amend', 'alter', 'correct', 'වෙනස්', 'නිවැරදි', 'மாற்ற', 'திருத்த'],
};

// English words must start at a word boundary ("son" should not match "person");
// Sinhala / Tamil stems are matched anywhere because they take suffixes.
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matchWord = (text, w) => (/^[\x00-\x7F]+$/.test(w) ? new RegExp(`\\b${escapeRe(w)}`).test(text) : text.includes(w));
const has = (text, words) => words.some((w) => matchWord(text, w));

// The question must be about passports at all; otherwise we do not guess (safety rule).
const DOMAIN = ['passport', 'travel document', 'nmrp', 'fingerprint', 'immigration', 'k 35', 'identification certificate',
  'ගමන් බලපත්', 'පාස්පෝට්', 'கடவுச்சீட்டு', 'கடவுச் சீட்டு', 'பாஸ்போர்ட்'];

function score(text) {
  const signal = Object.fromEntries(Object.entries(CONCEPTS).map(([k, words]) => [k, has(text, words)]));
  const scores = cases.map((c) => {
    let s = 0;
    for (const kw of c.keywords) if (matchWord(text, kw)) s += kw.includes(' ') ? 3 : 2;
    return { c, s };
  });
  const bump = (id, n) => { const row = scores.find((x) => x.c.id === id); row.s += n; };

  if (signal.lost && signal.abroad) bump('lost-abroad', 6);
  else if (signal.lost) bump('lost-sri-lanka', 4);
  if (signal.child) bump('child', 4);
  if (signal.urgent && !signal.lost) bump('urgent', 3);
  if (signal.abroad && !signal.lost) bump('overseas-application', 3);
  if (signal.amend) bump('amendments', 3);
  if (signal.new && !signal.child && !signal.abroad && !signal.lost) bump('ordinary-normal', 2);

  return scores.sort((a, b) => b.s - a.s);
}

export async function askAssistant(question) {
  const text = String(question || '').trim().slice(0, 500).toLowerCase();
  const language = detectLanguage(text);
  const inDomain = has(text, DOMAIN);

  // Try the model first (only when the question is at least about passports at
  // all - same safety boundary as before, and it saves a call on off-topic text).
  let ranked = null;
  let usedModel = false;
  if (inDomain) {
    // Bare titles don't give the embedding model enough to go on (e.g. "name
    // issue on passport" vs "Official passport" look closer than "Official
    // passport" vs "Alterations (amendments)" by title text alone) - folding
    // in each case's keywords gives it much more to compare against.
    const labels = cases.map((c) => `${c.title}. Keywords: ${c.keywords.join(', ')}`);
    const classified = await classifyQuestion(question.trim().slice(0, 500), labels);
    if (classified) {
      const byLabel = new Map(labels.map((l, i) => [l, cases[i]]));
      ranked = classified.map((r) => ({ c: byLabel.get(r.label), s: r.score })).filter((r) => r.c);
      usedModel = true;
    }
  }
  // Fall back to the rule-based keyword matcher if the model isn't configured
  // or the API call failed, so the assistant still works either way.
  if (!ranked) ranked = inDomain ? score(text) : cases.map((c) => ({ c, s: 0 }));

  const [top, second] = ranked;
  const matched = usedModel ? top.s >= LOW_CONF : top.s > 0;

  addDoc(collection(db, 'questions'), {
    question: question.slice(0, 500),
    language,
    matched: matched ? top.c.id : null,
    createdAt: serverTimestamp(),
  }).catch(() => { /* logging is best-effort */ });

  const NO_MATCH = {
    en: 'We could not find confirmed official guidance for this question. To be safe, please contact the Department of Immigration and Emigration on 1962.',
    si: 'මෙම ප්‍රශ්නයට තහවුරු කළ නිල මගපෙන්වීමක් සොයාගැනීමට නොහැකි විය. ආරක්ෂිත වීම සඳහා, කරුණාකර ආගමන හා විගමන දෙපාර්තමේන්තුව 1962 අංකයෙන් අමතන්න.',
    ta: 'இந்த கேள்விக்கு உறுதிப்படுத்தப்பட்ட அதிகாரபூர்வ வழிகாட்டுதலை நாங்கள் கண்டறிய முடியவில்லை. பாதுகாப்பாக இருக்க, குடிவரவு மற்றும் குடியகல்வு திணைக்களத்தை 1962 இல் தொடர்பு கொள்ளவும்.',
  };

  if (!matched) {
    return {
      language,
      match: null,
      message: NO_MATCH[language] || NO_MATCH.en,
      lastChecked: LAST_CHECKED,
    };
  }

  const confidence = usedModel
    ? (top.s >= HIGH_CONF ? 'high' : 'medium')
    : (top.s >= 6 && top.s >= second.s * 1.5 ? 'high' : 'medium');
  const c = localizeCase(top.c, language);
  return {
    language,
    confidence,
    match: {
      id: c.id,
      number: c.number,
      title: c.title,
      summary: c.summary,
      where: c.where,
      fee: c.fee,
      duration: c.duration,
      steps: c.steps.slice(0, 4).map((s) => s.text),
      totalSteps: c.steps.length,
      source: { ...sources[c.source], lastChecked: LAST_CHECKED },
    },
    alternatives: ranked.slice(1, 3).filter((r) => (usedModel ? r.s >= LOW_CONF : r.s > 0)).map((r) => ({ id: r.c.id, number: r.c.number, title: localizeCase(r.c, language).title })),
  };
}
