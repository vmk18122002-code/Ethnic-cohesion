import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { Plus, Trash2, Save, CheckCircle2, Lock } from 'lucide-react';
import { sources, categories } from '../../data/passport.js';
import {
  deleteCase, discardPendingCase, getAllCases, getCase, getPendingCase, getPendingCases,
  isCustomCase, promotePendingCase, saveCaseOverride, saveCustomCase, savePendingCase, slugify,
} from '../../lib/caseStore.js';
import { CASE_PASSWORDS, NEW_CASE_PASSWORD } from './casePasswords.js';
import { PasswordInput } from '../../components/ui.jsx';
import { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY } from '../../lib/emailjs.js';

const SUBMIT_SESSION_KEY = 'phlk_submit_case_ok';
const ADMIN_SESSION_KEY = 'phlk_admin_ok';

const BLANK = {
  title: '', summary: '', where: '', fee: '', duration: '',
  number: 1, source: Object.keys(sources)[0], category: [], keywords: [], editPassword: '',
  recipientName: '', recipientEmail: '',
  steps: [{ text: '', detail: '', formsLink: false }],
  documents: [{ name: '', note: '' }],
  special: [], notes: [], warnings: [],
};

function toFormState(c, isCust) {
  return {
    title: c.title, summary: c.summary, where: c.where, fee: c.fee, duration: c.duration,
    number: c.number, source: c.source, category: c.category || [], keywords: c.keywords || [],
    editPassword: isCust ? (c.editPassword || '') : '',
    recipientName: c.submittedBy?.name || '', recipientEmail: c.submittedBy?.email || '',
    steps: c.steps?.length ? c.steps.map((s) => ({ text: s.text || '', detail: s.detail || '', formsLink: !!s.formsLink })) : [{ text: '', detail: '', formsLink: false }],
    documents: c.documents?.length ? c.documents.map((d) => ({ name: d.name || '', note: d.note || '' })) : [{ name: '', note: '' }],
    special: c.special || [], notes: (c.notes || []).map((n) => ({ note: n })), warnings: (c.warnings || []).map((w) => ({ warning: w })),
  };
}

function ListEditor({ label, rows, setRows, fields, addRow, accent = 'var(--blue-600)' }) {
  return (
    <div className="mt-24">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b className="row gap-8"><span style={{ width: 8, height: 8, borderRadius: 999, background: accent, display: 'inline-block' }} />{label}</b>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRows([...rows, addRow])}><Plus size={14} /> Add</button>
      </div>
      <div className="stack gap-12 mt-12">
        {rows.map((row, i) => (
          <div key={i} className="card card-pad hover-lift" style={{ display: 'grid', gap: 8, borderLeft: `4px solid ${accent}` }}>
            {fields.map((f) => (
              f.type === 'checkbox' ? (
                <label key={f.key} className="row gap-8 small">
                  <input type="checkbox" checked={!!row[f.key]} onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, [f.key]: e.target.checked } : r)))} />
                  {f.label}
                </label>
              ) : (
                <input
                  key={f.key}
                  className="input no-icon"
                  placeholder={f.label}
                  value={row[f.key] || ''}
                  onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, [f.key]: e.target.value } : r)))}
                />
              )
            ))}
            <button type="button" className="btn btn-ghost btn-sm" style={{ width: 'fit-content', color: 'var(--danger, #b91c1c)' }} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
              <Trash2 size={14} /> Remove
            </button>
          </div>
        ))}
        {rows.length === 0 && <div className="muted small">None yet.</div>}
      </div>
    </div>
  );
}

export default function AdminCaseEditor({ reviewMode = false }) {
  const { id } = useParams();
  const isNew = !reviewMode && id === undefined;
  const { reload } = useOutletContext();
  const navigate = useNavigate();
  const [hasMaster, setHasMaster] = useState(() => sessionStorage.getItem(ADMIN_SESSION_KEY) === '1');
  const [form, setForm] = useState(null);
  const [custom, setCustom] = useState(isNew || reviewMode);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [casePassword, setCasePassword] = useState(null);
  const [unlocked, setUnlocked] = useState(isNew || reviewMode);
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState(false);

  const isPublicSubmit = isNew && !hasMaster;

  useEffect(() => {
    const onUnlock = () => setHasMaster(sessionStorage.getItem(ADMIN_SESSION_KEY) === '1');
    window.addEventListener('phlk-admin-unlock', onUnlock);
    return () => window.removeEventListener('phlk-admin-unlock', onUnlock);
  }, []);

  useEffect(() => {
    setSaved(false);
    setSubmittedOk(false);
    setError('');
    setPwInput('');
    setPwError(false);
    setConfirmDelete(false);

    if (reviewMode) {
      getPendingCase(id).then((c) => {
        if (!c) { setError('Submission not found — it may already have been posted or discarded.'); return; }
        setForm(toFormState(c, true));
        setCustom(true);
        setCasePassword(null);
        setUnlocked(true);
      });
      return;
    }

    if (isNew) {
      getAllCases().then((all) => setForm({ ...BLANK, number: all.length + 1 }));
      setCustom(true);
      if (hasMaster) {
        setCasePassword(null);
        setUnlocked(true);
      } else {
        setCasePassword(NEW_CASE_PASSWORD);
        setUnlocked(sessionStorage.getItem(SUBMIT_SESSION_KEY) === '1');
      }
      return;
    }

    Promise.all([getCase(id), isCustomCase(id)]).then(([c, isCust]) => {
      if (!c) { setError('Case not found.'); return; }
      setForm(toFormState(c, isCust));
      setCustom(isCust);
      const pw = isCust ? (c.editPassword || null) : (CASE_PASSWORDS[id] || null);
      setCasePassword(pw);
      setUnlocked(!pw || sessionStorage.getItem(`phlk_admin_case_ok_${id}`) === '1');
    });
  }, [id, isNew, reviewMode, hasMaster]);

  if (error) return <div className="alert alert-error">{error}</div>;

  if (submittedOk) {
    return (
      <div className="card card-pad" style={{ maxWidth: 420 }}>
        <div className="row gap-8" style={{ marginBottom: 12 }}>
          <div className="icon-tile"><CheckCircle2 size={18} /></div>
          <b>Thanks!</b>
        </div>
        <p className="muted small">Your case has been submitted for review. An admin will check it and publish it if everything looks good.</p>
        <button type="button" className="btn btn-ghost btn-block mt-16" onClick={() => { setSubmittedOk(false); setForm({ ...BLANK }); }}>Submit another case</button>
      </div>
    );
  }

  if (!form) return <div className="muted small">Loading…</div>;

  if (!unlocked) {
    const tryUnlock = (e) => {
      e.preventDefault();
      if (pwInput === casePassword) {
        sessionStorage.setItem(isNew ? SUBMIT_SESSION_KEY : `phlk_admin_case_ok_${id}`, '1');
        setUnlocked(true);
      } else {
        setPwError(true);
      }
    };
    return (
      <form onSubmit={tryUnlock} className="card card-pad" style={{ maxWidth: 360 }}>
        <div className="row gap-8" style={{ marginBottom: 12 }}>
          <div className="icon-tile"><Lock size={18} /></div>
          <b>{isNew ? 'Submit a new case' : form.title}</b>
        </div>
        <p className="muted small">{isNew ? 'Enter the new-case password to submit a case for review.' : 'This case needs its own password to edit.'}</p>
        <PasswordInput
          className="mt-8"
          placeholder={isNew ? 'New-case password' : 'Case password'}
          value={pwInput}
          onChange={(e) => { setPwInput(e.target.value); setPwError(false); }}
          autoFocus
        />
        {pwError && <div className="field-error mt-8">Incorrect password.</div>}
        <button className="btn btn-primary btn-block mt-16">Unlock</button>
      </form>
    );
  }

  const setField = (key, value) => setForm({ ...form, [key]: value });
  const canSetCasePassword = !isPublicSubmit;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title.trim(),
        summary: form.summary.trim(),
        where: form.where.trim(),
        fee: form.fee.trim(),
        duration: form.duration.trim(),
        number: Number(form.number) || 1,
        source: form.source,
        category: typeof form.category === 'string' ? form.category.split(',').map((s) => s.trim()).filter(Boolean) : form.category,
        keywords: typeof form.keywords === 'string' ? form.keywords.split(',').map((s) => s.trim()).filter(Boolean) : form.keywords,
        steps: form.steps.filter((s) => s.text.trim()).map((s) => ({ text: s.text.trim(), ...(s.detail?.trim() ? { detail: s.detail.trim() } : {}), ...(s.formsLink ? { formsLink: true } : {}) })),
        documents: form.documents.filter((d) => d.name.trim()).map((d) => ({ name: d.name.trim(), ...(d.note?.trim() ? { note: d.note.trim() } : {}) })),
        ...(form.special.filter((s) => s.situation?.trim()).length ? { special: form.special.filter((s) => s.situation?.trim()).map((s) => ({ situation: s.situation.trim(), docs: (s.docs || '').trim() })) } : {}),
        ...(form.notes.filter((n) => n.note?.trim()).length ? { notes: form.notes.filter((n) => n.note?.trim()).map((n) => n.note.trim()) } : {}),
        ...(form.warnings.filter((w) => w.warning?.trim()).length ? { warnings: form.warnings.filter((w) => w.warning?.trim()).map((w) => w.warning.trim()) } : {}),
      };
      if (!payload.title) throw new Error('Title is required.');
      if (canSetCasePassword && form.editPassword.trim()) payload.editPassword = form.editPassword.trim();

      if (isPublicSubmit) {
        if (!form.recipientName.trim() || !form.recipientEmail.trim()) throw new Error('Enter your name and email.');
        const [all, pending] = await Promise.all([getAllCases(), getPendingCases()]);
        let newId = slugify(payload.title);
        if (all.some((c) => c.id === newId) || pending.some((c) => c.id === newId)) newId = `${newId}-${Date.now().toString(36)}`;
        await savePendingCase(newId, { ...payload, submittedBy: { name: form.recipientName.trim(), email: form.recipientEmail.trim() }, submittedAt: Date.now() });
        try {
          await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            from_name: `New case submitted for review — ${payload.title}`,
            from_email: form.recipientEmail.trim(),
            reply_to: form.recipientEmail.trim(),
            proof: '',
            message: `A new case was submitted and is waiting for review.\n\nCase: ${payload.title}\nSubmitted by: ${form.recipientName.trim()} (${form.recipientEmail.trim()})\nReview link: ${window.location.origin}/admin/pending/${newId}`,
            case_title: payload.title,
            case_id: newId,
            page: `/admin/pending/${newId}`,
          }, { publicKey: EMAILJS_PUBLIC_KEY });
        } catch { /* best-effort — don't block the submission if the email fails */ }
        setSubmittedOk(true);
        return;
      }

      if (isNew) {
        if (!form.editPassword.trim()) throw new Error('Set a password for this new case.');
        if (!form.recipientName.trim() || !form.recipientEmail.trim()) throw new Error('Enter who this case is for and their email.');
        const all = await getAllCases();
        let newId = slugify(payload.title);
        if (all.some((c) => c.id === newId)) newId = `${newId}-${Date.now().toString(36)}`;
        await saveCustomCase(newId, payload);
        await reload();
        try {
          await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            from_name: `New case added — ${payload.title}`,
            from_email: form.recipientEmail.trim(),
            reply_to: form.recipientEmail.trim(),
            proof: '',
            message: `A new case was added to the admin dashboard.\n\nCase: ${payload.title}\nAssigned to: ${form.recipientName.trim()} (${form.recipientEmail.trim()})\nCase password: ${form.editPassword.trim()}\nEdit link: ${window.location.origin}/admin/case/${newId}\n\nForward the password and edit link above to ${form.recipientName.trim()}.`,
            case_title: payload.title,
            case_id: newId,
            page: `/admin/case/${newId}`,
          }, { publicKey: EMAILJS_PUBLIC_KEY });
        } catch { /* best-effort — don't block case creation if the email fails */ }
        navigate(`/admin/case/${newId}`);
      } else if (reviewMode) {
        await promotePendingCase(id, payload);
        await reload();
        navigate('/admin');
        return;
      } else if (custom) {
        await saveCustomCase(id, payload);
        await reload();
      } else {
        await saveCaseOverride(id, payload);
        await reload();
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    setError('');
    try {
      if (reviewMode) {
        await discardPendingCase(id);
        navigate('/admin');
      } else {
        await deleteCase(id, custom);
        await reload();
        navigate('/admin');
      }
    } catch (err) {
      setError(err.message || 'Could not delete.');
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={save}>
      <div
        className="row"
        style={{
          justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 5,
          background: 'linear-gradient(135deg, var(--blue-600), var(--blue-700))', color: '#fff',
          padding: '16px 20px', borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow-blue)', border: '1px solid var(--blue-700)',
        }}
      >
        <h2 style={{ fontSize: 20, color: '#fff' }}>
          {reviewMode ? 'Review submission' : isNew ? (isPublicSubmit ? 'Submit a new case' : 'New case') : (form.title || '(untitled)')}
        </h2>
        <div className="row gap-8">
          {!isNew && !reviewMode && (
            <button type="button" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }} onClick={() => setConfirmDelete(true)}>
              <Trash2 size={15} /> Delete case
            </button>
          )}
          {reviewMode && (
            <button type="button" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }} onClick={() => setConfirmDelete(true)}>
              <Trash2 size={15} /> Discard
            </button>
          )}
          <button className="btn btn-white" disabled={saving}>
            <Save size={15} />
            {' '}
            {saving
              ? (reviewMode ? 'Posting…' : isPublicSubmit ? 'Submitting…' : 'Saving…')
              : (reviewMode ? 'Post' : isPublicSubmit ? 'Submit for review' : 'Save')}
          </button>
        </div>
      </div>

      {confirmDelete && (
        <div className="alert alert-error mt-16" style={{ display: 'grid', gap: 10 }}>
          <b>{reviewMode ? `Discard "${form.title || '(untitled)'}"?` : `Delete "${form.title || '(untitled)'}" completely?`}</b>
          <span className="small">
            {reviewMode
              ? 'This removes the submission without publishing it — it cannot be undone.'
              : custom
                ? 'This permanently removes the case — it cannot be undone.'
                : 'This hides the case everywhere on the site. It can be restored later from the admin home page.'}
          </span>
          <div className="row gap-8">
            <button type="button" className="btn btn-sm" style={{ background: 'var(--danger)', color: '#fff' }} disabled={deleting} onClick={remove}>
              {deleting ? (reviewMode ? 'Discarding…' : 'Deleting…') : (reviewMode ? 'Yes, discard it' : 'Yes, delete it')}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={deleting} onClick={() => setConfirmDelete(false)}>Cancel</button>
          </div>
        </div>
      )}

      {saved && <div className="alert alert-info mt-16 row gap-8"><CheckCircle2 size={16} /> Saved.</div>}
      {error && <div className="alert alert-error mt-16">{error}</div>}

      <div className="card card-pad mt-24">
        <div className="grid grid-2">
          <div className="field"><label className="small muted">Title</label><input className="input no-icon" value={form.title} onChange={(e) => setField('title', e.target.value)} /></div>
          <div className="field"><label className="small muted">Where</label><input className="input no-icon" value={form.where} onChange={(e) => setField('where', e.target.value)} /></div>
          <div className="field"><label className="small muted">Fee</label><input className="input no-icon" value={form.fee} onChange={(e) => setField('fee', e.target.value)} /></div>
          <div className="field"><label className="small muted">Duration</label><input className="input no-icon" value={form.duration} onChange={(e) => setField('duration', e.target.value)} /></div>
          <div className="field"><label className="small muted">Case number</label><input type="number" className="input no-icon" value={form.number} onChange={(e) => setField('number', e.target.value)} /></div>
          <div className="field">
            <label className="small muted">Official source</label>
            <select className="input no-icon" value={form.source} onChange={(e) => setField('source', e.target.value)}>
              {Object.entries(sources).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {(isNew || custom) && canSetCasePassword && (
          <div className="field mt-16" style={{ maxWidth: 320 }}>
            <label className="small muted">Case password {isNew ? '(required — share this with whoever should edit just this case)' : '(change to rotate access)'}</label>
            <input
              type="text"
              className="input no-icon"
              placeholder="e.g. courier-2026"
              value={form.editPassword}
              onChange={(e) => setField('editPassword', e.target.value)}
            />
          </div>
        )}

        {(isNew || reviewMode) && (
          <div className="grid grid-2 mt-16" style={{ maxWidth: 420 }}>
            <div className="field">
              <label className="small muted">{isPublicSubmit ? 'Your name (required)' : reviewMode ? 'Submitted by (name)' : 'Who is this case for? (required)'}</label>
              <input
                className="input no-icon"
                placeholder={isPublicSubmit ? 'Your name' : 'e.g. Nisha'}
                value={form.recipientName}
                onChange={(e) => setField('recipientName', e.target.value)}
              />
            </div>
            <div className="field">
              <label className="small muted">
                {isPublicSubmit ? 'Your email (required)' : reviewMode ? 'Submitted by (email)' : "Their email (required — the password above gets emailed to admin for forwarding)"}
              </label>
              <input
                type="email"
                className="input no-icon"
                placeholder="name@example.com"
                value={form.recipientEmail}
                onChange={(e) => setField('recipientEmail', e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="field mt-16">
          <label className="small muted">Summary</label>
          <textarea className="input no-icon" rows={2} style={{ resize: 'vertical' }} value={form.summary} onChange={(e) => setField('summary', e.target.value)} />
        </div>

        <div className="grid grid-2 mt-16">
          <div className="field">
            <label className="small muted">Categories (comma separated: {categories.map((c) => c.key).join(', ')})</label>
            <input className="input no-icon" value={Array.isArray(form.category) ? form.category.join(', ') : form.category} onChange={(e) => setField('category', e.target.value)} />
          </div>
          <div className="field">
            <label className="small muted">Search keywords (comma separated)</label>
            <input className="input no-icon" value={Array.isArray(form.keywords) ? form.keywords.join(', ') : form.keywords} onChange={(e) => setField('keywords', e.target.value)} />
          </div>
        </div>
      </div>

      <ListEditor
        label="Steps"
        rows={form.steps}
        setRows={(rows) => setField('steps', rows)}
        fields={[{ key: 'text', label: 'Step text' }, { key: 'detail', label: 'Detail (optional)' }, { key: 'formsLink', label: 'Links to Forms & downloads page', type: 'checkbox' }]}
        addRow={{ text: '', detail: '', formsLink: false }}
        accent="var(--blue-600)"
      />
      <ListEditor
        label="Documents checklist"
        rows={form.documents}
        setRows={(rows) => setField('documents', rows)}
        fields={[{ key: 'name', label: 'Document name' }, { key: 'note', label: 'Note (optional)' }]}
        addRow={{ name: '', note: '' }}
        accent="var(--success)"
      />
      <ListEditor
        label="Special situations (optional)"
        rows={form.special}
        setRows={(rows) => setField('special', rows)}
        fields={[{ key: 'situation', label: 'Situation' }, { key: 'docs', label: 'What to bring' }]}
        addRow={{ situation: '', docs: '' }}
        accent="var(--warn)"
      />
      <ListEditor
        label="Notes (optional)"
        rows={form.notes}
        setRows={(rows) => setField('notes', rows)}
        fields={[{ key: 'note', label: 'Note text' }]}
        addRow={{ note: '' }}
        accent="var(--muted)"
      />
      <ListEditor
        label="Warnings (optional)"
        rows={form.warnings}
        setRows={(rows) => setField('warnings', rows)}
        fields={[{ key: 'warning', label: 'Warning text' }]}
        addRow={{ warning: '' }}
        accent="#dc2626"
      />
    </form>
  );
}
