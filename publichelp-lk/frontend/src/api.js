import { categories, contacts, forms, gaps, offices, sources, LAST_CHECKED, SITE_LAST_UPDATE } from './data/passport.js';
import { calculateFees, feesTable } from './lib/fees.js';
import { askAssistant } from './lib/assistant.js';
import { localizeCase, localizeCategories, localizeForms, localizeOffices, localizeContacts, localizeGaps } from './lib/localize.js';
import { getAllCases, getCase } from './lib/caseStore.js';

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

const withSource = (c) => ({ ...c, source: { ...sources[c.source], lastChecked: LAST_CHECKED } });
const summary = ({ id, number, category, title, summary, where, fee, duration }) =>
  ({ id, number, category, title, summary, where, fee, duration });

// Mirrors the previous HTTP api(path, { method, body }) contract so every page
// component keeps working unchanged, now backed by local data + Firestore
// instead of an Express server. `lang` (si/ta/en) localizes passport content.
export async function api(path, { method = 'GET', body } = {}) {
  try {
    const [route, qs] = path.split('?');
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    const lang = query.lang || body?.lang || 'en';

    if (route === '/passport/meta' && method === 'GET') {
      const allCases = await getAllCases();
      return { lastChecked: LAST_CHECKED, siteLastUpdate: SITE_LAST_UPDATE, sources, gaps: localizeGaps(gaps, lang), categories: localizeCategories(categories, lang), totalCases: allCases.length };
    }
    if (route === '/passport/cases' && method === 'GET') {
      const allCases = await getAllCases();
      let list = allCases.map((c) => localizeCase(c, lang));
      if (query.category) list = list.filter((c) => c.category.includes(query.category));
      if (query.q) {
        const needle = query.q.toLowerCase();
        list = list.filter((c) => [c.title, c.summary, ...c.keywords].join(' ').toLowerCase().includes(needle));
      }
      return { cases: list.map(summary), lastChecked: LAST_CHECKED };
    }
    const caseMatch = route.match(/^\/passport\/cases\/([^/]+)$/);
    if (caseMatch && method === 'GET') {
      const found = await getCase(caseMatch[1]);
      if (!found) throw new ApiError('Case not found.', 404);
      const { keywords, editPassword, ...rest } = withSource(localizeCase(found, lang));
      return { case: rest };
    }
    if (route === '/passport/fees' && method === 'GET') return feesTable(lang);
    if (route === '/passport/fees/calculate' && method === 'POST') {
      try { return calculateFees(body, lang); } catch (e) { throw new ApiError(e.message, e.status || 400); }
    }
    if (route === '/passport/forms' && method === 'GET') return { forms: localizeForms(forms, lang), downloads: sources.downloads, lastChecked: LAST_CHECKED };
    if (route === '/passport/offices' && method === 'GET') return { offices: localizeOffices(offices, lang), map: sources.map, lastChecked: LAST_CHECKED };
    if (route === '/passport/contacts' && method === 'GET') return { contacts: localizeContacts(contacts, lang), source: sources.contact, lastChecked: LAST_CHECKED };

    if (route === '/assistant/ask' && method === 'POST') {
      const question = String(body?.question || '').trim().slice(0, 500);
      if (question.length < 3) throw new ApiError('Please type your question.', 400);
      return askAssistant(question);
    }

    throw new ApiError('Not found.', 404);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Something went wrong.', err.status || 500);
  }
}

export const lkr = (n) => `LKR ${Number(n).toLocaleString('en-LK')}`;
