import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../firebase.js';
import { cases as staticCases } from '../data/passport.js';

// Lets the admin dashboard edit existing passport cases or add new ones
// without touching the static data/passport.js file. `caseOverrides/{id}`
// replaces a static case's editable fields; `customCases/{id}` are brand-new
// cases added entirely from the dashboard. Both are merged over the static
// list at read time, so every page that already calls getAllCases()/getCase()
// picks up admin edits automatically. Sinhala/Tamil translations are keyed by
// case id (see localize.js) so they keep working for overridden cases and
// simply fall back to English for brand-new ones until someone adds a
// translation — same known gap as the rest of the site's i18n content.
//
// A static case can't actually be removed from data/passport.js at runtime,
// so deleting one writes a tombstone to `deletedCases/{id}` instead (filtered
// out of every read) — "Restore" on the admin home page just removes that
// tombstone. A custom case has no static backing, so deleting it really
// deletes the `customCases/{id}` doc.
const OVERRIDES = 'caseOverrides';
const CUSTOM = 'customCases';
const DELETED = 'deletedCases';
const PENDING = 'pendingCases';

let cache = null;

async function loadCollections() {
  if (cache) return cache;
  const [overrideSnap, customSnap, deletedSnap] = await Promise.all([
    getDocs(collection(db, OVERRIDES)).catch(() => ({ docs: [] })),
    getDocs(collection(db, CUSTOM)).catch(() => ({ docs: [] })),
    getDocs(collection(db, DELETED)).catch(() => ({ docs: [] })),
  ]);
  cache = {
    overrides: new Map(overrideSnap.docs.map((d) => [d.id, d.data()])),
    custom: new Map(customSnap.docs.map((d) => [d.id, d.data()])),
    deleted: new Set(deletedSnap.docs.map((d) => d.id)),
  };
  return cache;
}

export function invalidateCaseCache() {
  cache = null;
}

export async function getAllCases() {
  const { overrides, custom, deleted } = await loadCollections();
  const merged = staticCases
    .filter((c) => !deleted.has(c.id))
    .map((c) => (overrides.has(c.id) ? { ...c, ...overrides.get(c.id), id: c.id } : c));
  const customCases = [...custom.entries()].filter(([id]) => !deleted.has(id)).map(([id, data]) => ({ ...data, id }));
  return [...merged, ...customCases];
}

export async function getDeletedStaticCases() {
  const { deleted } = await loadCollections();
  return staticCases.filter((c) => deleted.has(c.id));
}

export async function deleteCase(id, isCustom) {
  if (isCustom) {
    await deleteDoc(doc(db, CUSTOM, id));
  } else {
    await setDoc(doc(db, DELETED, id), { deletedAt: Date.now() });
  }
  invalidateCaseCache();
}

export async function restoreCase(id) {
  await deleteDoc(doc(db, DELETED, id));
  invalidateCaseCache();
}

export async function getCase(id) {
  const all = await getAllCases();
  return all.find((c) => c.id === id) || null;
}

export async function isCustomCase(id) {
  const { custom } = await loadCollections();
  return custom.has(id);
}

export async function saveCaseOverride(id, data) {
  await setDoc(doc(db, OVERRIDES, id), data);
  invalidateCaseCache();
}

export async function saveCustomCase(id, data) {
  await setDoc(doc(db, CUSTOM, id), data);
  invalidateCaseCache();
}

export function slugify(title) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'case';
}

// Cases submitted via the public "submit a new case" flow (new-case password,
// not the master admin password) land here instead of `customCases`, so they
// never show on the public site until an admin reviews and posts them.
export async function getPendingCases() {
  const snap = await getDocs(collection(db, PENDING)).catch(() => ({ docs: [] }));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

export async function getPendingCase(id) {
  const all = await getPendingCases();
  return all.find((c) => c.id === id) || null;
}

export async function savePendingCase(id, data) {
  await setDoc(doc(db, PENDING, id), data);
}

// Admin approves a submission: it becomes a real live case, the pending doc goes away.
export async function promotePendingCase(id, data) {
  await setDoc(doc(db, CUSTOM, id), data);
  await deleteDoc(doc(db, PENDING, id));
  invalidateCaseCache();
}

export async function discardPendingCase(id) {
  await deleteDoc(doc(db, PENDING, id));
}
