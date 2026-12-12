import { useState } from 'react';
import { Lock } from 'lucide-react';
import { PasswordInput } from '../../components/ui.jsx';

// Simple client-side gate — not real server-side security (there's no
// Firebase Auth on this project, see project memory on why login was
// removed). This only stops casual visitors who stumble on /admin; anyone
// who inspects the bundle can read ADMIN_PASSWORD or call Firestore
// directly. Good enough for a small team dashboard, not a security boundary.
// Change the password by editing the constant below.
export const ADMIN_PASSWORD = 'publichelp-admin-2026';
const SESSION_KEY = 'phlk_admin_ok';

export default function AdminGate({ children }) {
  const [ok, setOk] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  if (ok) return children;

  const submit = (e) => {
    e.preventDefault();
    if (input === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setOk(true);
      window.dispatchEvent(new Event('phlk-admin-unlock'));
    } else {
      setError(true);
    }
  };

  return (
    <div style={{ minHeight: '50vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form onSubmit={submit} className="card card-pad" style={{ width: '100%', maxWidth: 320 }}>
        <div className="row gap-8" style={{ marginBottom: 16 }}>
          <div className="icon-tile"><Lock size={20} /></div>
          <b style={{ fontSize: 17 }}>Admin access</b>
        </div>
        <PasswordInput
          placeholder="Password"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(false); }}
          autoFocus
        />
        {error && <div className="field-error mt-8">Incorrect password.</div>}
        <button className="btn btn-primary btn-block mt-16">Enter</button>
      </form>
    </div>
  );
}
