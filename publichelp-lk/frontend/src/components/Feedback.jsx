import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquarePlus, X, Send, CheckCircle2, MessageSquareText } from 'lucide-react';
import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase.js';
import { Page, fadeUp, stagger } from './ui.jsx';
import { useLang } from '../context/LangContext.jsx';

function relativeTime(ts) {
  if (!ts?.toDate) return '';
  const d = ts.toDate();
  const mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

const CATEGORIES = ['helped', 'wrong', 'other'];
const CATEGORY_PILL_CLASS = { helped: 'pill', wrong: 'pill-warn', other: 'pill-muted' };
const CATEGORY_AVATAR_CLASS = { helped: '', wrong: 'warn', other: 'muted' };

function FeedbackEntry({ f }) {
  const { t } = useLang();
  const name = f.name || t('feedbackAnonymous');
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <div className="card card-pad feedback-entry">
      <div className={`feedback-avatar ${CATEGORY_AVATAR_CLASS[f.category] || ''}`}>{initial}</div>
      <div className="grow">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="small"><b>{t('feedbackLabelName')}:</b> {name}</div>
          <span className="muted small">{relativeTime(f.createdAt)}</span>
        </div>
        {(f.caseTitle || f.category) && (
          <div className="stack gap-4 mt-8">
            {f.caseTitle && <div className="small"><b>{t('feedbackLabelCase')}:</b> {f.caseTitle}</div>}
            {f.category && (
              <div className="small row gap-8" style={{ alignItems: 'center' }}>
                <b>{t('feedbackLabelType')}:</b>
                <span className={`pill ${CATEGORY_PILL_CLASS[f.category] || 'pill-muted'}`}>{t(`feedbackCat_${f.category}`)}</span>
              </div>
            )}
          </div>
        )}
        <div className="small mt-8"><b>{t('feedbackLabelComment')}:</b></div>
        <p className="feedback-message">{f.message}</p>
      </div>
    </div>
  );
}

// Reusable feedback button + modal. Writes to, and reads from, the
// `feedback` Firestore collection (same best-effort write pattern as the
// assistant's `questions` log). Unlike `questions`, this collection is
// publicly readable — anyone opening this panel sees everyone's feedback,
// since the site has no login/admin area to restrict it to.
export default function FeedbackWidget({ context = 'general', renderTrigger, caseTitle }) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState(null);

  const close = () => { setOpen(false); setSent(false); setMessage(''); setName(''); setCategory(''); };

  const loadFeedback = () => {
    getDocs(query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(50)))
      .then((snap) => setList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setList([]));
  };

  useEffect(() => {
    if (!open) return;
    loadFeedback();
  }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || busy) return;
    setBusy(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        message: text.slice(0, 1000),
        context,
        ...(caseTitle ? { caseTitle } : {}),
        ...(name.trim() ? { name: name.trim().slice(0, 80) } : {}),
        ...(category ? { category } : {}),
        lang,
        page: window.location.pathname,
        createdAt: serverTimestamp(),
      });
    } catch {
      /* best-effort, same as the assistant's question log */
    } finally {
      setBusy(false);
      setSent(true);
      setMessage('');
      setName('');
      setCategory('');
      setList(null);
      loadFeedback();
    }
  };

  return (
    <>
      {renderTrigger ? renderTrigger(() => setOpen(true)) : (
        <button className="btn btn-feedback btn-sm btn-block" onClick={() => setOpen(true)}>
          <MessageSquarePlus size={14} /> {t('feedbackBtn')}
        </button>
      )}
      <AnimatePresence>
        {open && (
          <motion.div className="feedback-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
            <motion.div
              className="card feedback-modal"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            >
              <button className="icon-btn feedback-close" onClick={close} aria-label="Close"><X size={16} /></button>
              <div className="feedback-modal-side">
                <MessageSquareText size={56} strokeWidth={1.5} />
              </div>
              <div className="feedback-modal-main">
              {sent ? (
                <div style={{ textAlign: 'center', padding: '14px 4px' }}>
                  <CheckCircle2 size={36} color="var(--success)" />
                  <h3 className="mt-16">{t('feedbackThanksTitle')}</h3>
                  <p className="muted small mt-8">{t('feedbackThanksBody')}</p>
                  <button className="btn btn-dark btn-sm mt-16" onClick={close}>{t('close')}</button>
                </div>
              ) : (
                <form onSubmit={submit}>
                  <h3>{t('feedbackTitle')}</h3>
                  <p className="muted small mt-8">{t('feedbackSubtitle')}</p>
                  <div className="field mt-16">
                    <input
                      className="input no-icon"
                      placeholder={t('feedbackNamePlaceholder')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={80}
                    />
                  </div>
                  <div className="row wrap gap-8 mt-12">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`pill ${category === c ? CATEGORY_PILL_CLASS[c] : 'pill-muted'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setCategory(category === c ? '' : c)}
                      >
                        {t(`feedbackCat_${c}`)}
                      </button>
                    ))}
                  </div>
                  <div className="field mt-8">
                    <textarea
                      className="input no-icon"
                      rows={4}
                      style={{ resize: 'vertical' }}
                      placeholder={t('feedbackPlaceholder')}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={1000}
                      required
                      autoFocus
                    />
                  </div>
                  <button className="btn btn-dark btn-block" disabled={busy || !message.trim()}>
                    <Send size={15} /> {busy ? t('feedbackSending') : t('feedbackSubmit')}
                  </button>
                </form>
              )}

              <div className="feedback-list mt-24" style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                <div className="row gap-8 small muted" style={{ fontWeight: 700 }}><MessageSquareText size={14} /> {t('feedbackListTitle')}</div>
                <div className="mt-8" style={{ maxHeight: 220, overflowY: 'auto', display: 'grid', gap: 10 }}>
                  {list === null && <div className="muted small">…</div>}
                  {list?.length === 0 && <div className="muted small">{t('feedbackListEmpty')}</div>}
                  {list?.map((f) => <FeedbackEntry key={f.id} f={f} />)}
                </div>
              </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Dedicated page (sidebar "Feedback" nav item) — read-only history of
// everyone's submissions. Submitting still happens via FeedbackWidget's
// modal, reached from the in-context buttons on case/contacts pages.
export function FeedbackHistory() {
  const { t } = useLang();
  const [list, setList] = useState(null);

  useEffect(() => {
    getDocs(query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(100)))
      .then((snap) => setList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setList([]));
  }, []);

  return (
    <Page>
      <div className="section-title" style={{ marginTop: 0 }}>
        <h3 className="row gap-8"><MessageSquareText size={18} /> {t('feedbackListTitle')}</h3>
      </div>
      <motion.div className="stack gap-12" variants={stagger(0.03)} initial="hidden" animate="show">
        {list === null && <div className="muted small">…</div>}
        {list?.length === 0 && <div className="muted small">{t('feedbackListEmpty')}</div>}
        {list?.map((f) => (
          <motion.div key={f.id} variants={fadeUp}>
            <FeedbackEntry f={f} />
          </motion.div>
        ))}
      </motion.div>
    </Page>
  );
}
