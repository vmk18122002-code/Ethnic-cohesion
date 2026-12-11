import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X, Send, CheckCircle2 } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { useLang } from '../context/LangContext.jsx';
import { getAllCases } from '../lib/caseStore.js';

const EMAILJS_SERVICE_ID = 'service_14onijw';
const EMAILJS_TEMPLATE_ID = 'template_8e9q9eg';
const EMAILJS_PUBLIC_KEY = '1O9eu4fEcwq4DNk3F';

// Lets a visitor flag a wrong/outdated step directly from the case page.
// Sends straight to the team's inbox via EmailJS — no backend involved.
// Template variables available to the EmailJS template: from_name,
// from_email, reply_to, proof, message, case_title, case_id, page.
export default function ReportIssue({ caseTitle, caseId }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [proof, setProof] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);
  const [cases, setCases] = useState(null);
  const [selectedCaseId, setSelectedCaseId] = useState(caseId);

  useEffect(() => {
    if (!open) return;
    getAllCases().then(setCases).catch(() => setCases([]));
  }, [open]);

  const close = () => { setOpen(false); setSent(false); setError(false); setName(''); setEmail(''); setProof(''); setMessage(''); setSelectedCaseId(caseId); };

  const submit = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || busy) return;
    setBusy(true);
    setError(false);
    const selectedCase = cases?.find((c) => c.id === selectedCaseId);
    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name: name.trim() || t('feedbackAnonymous'),
        from_email: email.trim(),
        reply_to: email.trim(),
        proof: proof.trim(),
        message: text.slice(0, 1000),
        case_title: selectedCase?.title || caseTitle,
        case_id: selectedCaseId || caseId,
        page: window.location.pathname,
      }, { publicKey: EMAILJS_PUBLIC_KEY });
      setSent(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="btn btn-report btn-sm btn-block" onClick={() => setOpen(true)}>
        <AlertTriangle size={14} /> {t('reportIssueBtn')}
      </button>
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
              <div className="feedback-modal-side warn">
                <AlertTriangle size={56} strokeWidth={1.5} />
              </div>
              <div className="feedback-modal-main">
              {sent ? (
                <div style={{ textAlign: 'center', padding: '14px 4px' }}>
                  <CheckCircle2 size={36} color="var(--success)" />
                  <h3 className="mt-16">{t('reportIssueThanksTitle')}</h3>
                  <p className="muted small mt-8">{t('reportIssueThanksBody')}</p>
                  <button className="btn btn-dark btn-sm mt-16" onClick={close}>{t('close')}</button>
                </div>
              ) : (
                <form onSubmit={submit}>
                  <h3>{t('reportIssueTitle')}</h3>
                  <p className="muted small mt-8">{t('reportIssueSubtitle')}</p>
                  <div className="field mt-16">
                    <label className="small muted">{t('reportIssueCaseLabel')}</label>
                    <select className="input no-icon" value={selectedCaseId} onChange={(e) => setSelectedCaseId(e.target.value)} disabled={!cases}>
                      {!cases && <option value={selectedCaseId}>{caseTitle}</option>}
                      {cases?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                  </div>
                  <div className="field mt-8">
                    <input
                      className="input no-icon"
                      placeholder={t('reportIssueNamePlaceholder')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={80}
                      required
                    />
                  </div>
                  <div className="field mt-8">
                    <input
                      type="email"
                      className="input no-icon"
                      placeholder={t('reportIssueEmailPlaceholder')}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={120}
                      required
                    />
                  </div>
                  <div className="field mt-8">
                    <textarea
                      className="input no-icon"
                      rows={4}
                      style={{ resize: 'vertical' }}
                      placeholder={t('reportIssuePlaceholder')}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={1000}
                      required
                      autoFocus
                    />
                  </div>
                  <div className="field mt-8">
                    <label className="small muted">{t('reportIssueProofLabel')}</label>
                    <textarea
                      className="input no-icon"
                      rows={2}
                      style={{ resize: 'vertical' }}
                      placeholder={t('reportIssueProofPlaceholder')}
                      value={proof}
                      onChange={(e) => setProof(e.target.value)}
                      maxLength={500}
                      required
                    />
                  </div>
                  {error && <div className="alert alert-error mt-8">{t('reportIssueError')}</div>}
                  <button className="btn btn-dark btn-block mt-8" disabled={busy || !name.trim() || !email.trim() || !proof.trim() || !message.trim()}>
                    <Send size={15} /> {busy ? t('feedbackSending') : t('reportIssueSubmit')}
                  </button>
                </form>
              )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
