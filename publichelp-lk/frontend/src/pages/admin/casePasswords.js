// Per-case edit passwords. The global AdminGate password gets you into the
// dashboard (see cases, read content); editing any one *existing* case also
// needs that case's own password below, so access to a single case can be
// handed out without giving someone the ability to edit every case.
// Brand-new cases added from the dashboard have no entry here, so they only
// need the global admin password (there's nothing to hand out a password for
// until the case already exists). Same caveat as the global password: this
// is a client-side check, not real server-side security.
// Lets someone who isn't the master admin submit a brand-new case for
// review via /admin/new (shown there instead of the master password whenever
// no admin session is active) — the submission lands in `pendingCases` and
// only goes live once an admin opens it under /admin/pending/<id> and posts
// it. Change this to rotate who can submit, independent of ADMIN_PASSWORD.
export const NEW_CASE_PASSWORD = 'new-case-2026';

export const CASE_PASSWORDS = {
  'ordinary-normal': 'ordinary-normal-2026',
  urgent: 'urgent-2026',
  child: 'child-2026',
  'dual-citizen': 'dual-citizen-2026',
  'lost-sri-lanka': 'lost-sri-lanka-2026',
  'lost-abroad': 'lost-abroad-2026',
  'overseas-application': 'overseas-application-2026',
  'overseas-fingerprints': 'overseas-fingerprints-2026',
  amendments: 'amendments-2026',
  diplomatic: 'diplomatic-2026',
  official: 'official-2026',
  nmrp: 'nmrp-2026',
  'identification-certificate': 'identification-certificate-2026',
  'other-services': 'other-services-2026',
  courier: 'courier-2026',
};
