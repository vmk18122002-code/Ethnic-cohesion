import { useEffect, useState, useCallback } from 'react';
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Plus, LogOut, ArrowLeft, LayoutGrid, Sparkles, Lock } from 'lucide-react';
import { Logo } from '../../components/ui.jsx';
import { getAllCases, getCase, isCustomCase } from '../../lib/caseStore.js';

// A distinct accent set from the user-facing site's blue-only palette, so
// the admin dashboard reads as its own colorful "workspace" rather than a
// recolor of the public pages.
const AVATAR_COLORS = [
  { bg: '#e0f2fe', fg: '#0369a1' }, // sky
  { bg: '#fce7f3', fg: '#be185d' }, // pink
  { bg: '#ccfbf1', fg: '#0f766e' }, // teal
  { bg: '#fef3c7', fg: '#b45309' }, // amber
  { bg: '#ede9fe', fg: '#6d28d9' }, // violet
];

function Avatar({ title, index }) {
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <span
      style={{
        width: 26, height: 26, borderRadius: 8, flexShrink: 0, display: 'grid', placeItems: 'center',
        background: color.bg, color: color.fg, fontSize: 12, fontWeight: 700,
      }}
    >
      {title.charAt(0).toUpperCase()}
    </span>
  );
}

export default function AdminLayout() {
  const { id } = useParams();
  const [hasMaster, setHasMaster] = useState(() => sessionStorage.getItem('phlk_admin_ok') === '1');
  const [cases, setCases] = useState(null);
  const [customCount, setCustomCount] = useState(0);
  const [singleCase, setSingleCase] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onUnlock = () => setHasMaster(sessionStorage.getItem('phlk_admin_ok') === '1');
    window.addEventListener('phlk-admin-unlock', onUnlock);
    return () => window.removeEventListener('phlk-admin-unlock', onUnlock);
  }, []);

  const reload = useCallback(() => {
    if (hasMaster) {
      getAllCases().then(async (all) => {
        setCases(all);
        const flags = await Promise.all(all.map((c) => isCustomCase(c.id)));
        setCustomCount(flags.filter(Boolean).length);
      });
    } else if (id && id !== 'new') {
      getCase(id).then(setSingleCase);
    }
  }, [hasMaster, id]);
  useEffect(() => { reload(); }, [reload]);

  const logout = () => { sessionStorage.removeItem('phlk_admin_ok'); navigate('/'); };

  return (
    <div className="app-shell">
      <aside className="sidebar" style={{ width: 280 }}>
        <div className="sidebar-head">
          <Logo />
          {hasMaster && <button className="icon-btn" onClick={logout} title="Log out"><LogOut size={16} /></button>}
        </div>

        {hasMaster ? (
          <>
            <div style={{ padding: '0 14px' }}>
              <NavLink
                to="/admin/new"
                className="btn btn-sm btn-block"
                style={{ background: 'linear-gradient(135deg, #14b8a6, #0ea5e9)', color: '#fff', boxShadow: '0 8px 20px rgba(14, 165, 233, 0.35)' }}
              >
                <Plus size={14} /> Add new case
              </NavLink>
            </div>
            <div className="side-label">All cases</div>
            <div className="sidebar-scroll">
              {cases === null && <div className="muted small" style={{ padding: '0 12px' }}>Loading…</div>}
              {cases?.map((c, i) => (
                <NavLink key={c.id} to={`/admin/case/${c.id}`} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="active-bg" />}
                      <Avatar title={c.title} index={i} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </>
        ) : id && id !== 'new' ? (
          <>
            <div className="side-label">Your access</div>
            <div className="sidebar-scroll">
              {!singleCase && <div className="muted small" style={{ padding: '0 12px' }}>Loading…</div>}
              {singleCase && (
                <div className="side-link active" style={{ cursor: 'default' }}>
                  <span className="active-bg" />
                  <Avatar title={singleCase.title} index={0} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{singleCase.title}</span>
                </div>
              )}
            </div>
            <div className="muted small" style={{ padding: '0 14px' }}>This link only lets you edit this one case.</div>
          </>
        ) : (
          <div className="row gap-8 muted small" style={{ padding: '0 14px' }}><Lock size={14} /> Enter the admin password to see all cases.</div>
        )}

        <div style={{ padding: 14 }}>
          <a href="/" className="row gap-8 small muted"><ArrowLeft size={14} /> Back to site</a>
        </div>
      </aside>
      <div className="main" style={{ marginLeft: 280 }}>
        <header className="topbar">
          <div>
            <div className="crumb">Admin</div>
            <h1>Edit case content</h1>
          </div>
        </header>
        <div className="page">
          {hasMaster && (
            <div className="grid grid-2 mt-8" style={{ marginBottom: 8 }}>
              <div className="card card-pad row gap-16" style={{ background: 'linear-gradient(135deg, #0ea5e9, #0369a1)', color: '#fff', border: 0 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' }}>
                  <LayoutGrid size={22} />
                </div>
                <div>
                  <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{cases?.length ?? '—'}</div>
                  <div className="small" style={{ opacity: 0.85 }}>Total cases</div>
                </div>
              </div>
              <div className="card card-pad row gap-16" style={{ background: 'linear-gradient(135deg, #f59e0b, #be185d)', color: '#fff', border: 0 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' }}>
                  <Sparkles size={22} />
                </div>
                <div>
                  <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{customCount}</div>
                  <div className="small" style={{ opacity: 0.85 }}>Added via dashboard</div>
                </div>
              </div>
            </div>
          )}
          <Outlet context={{ reload }} />
        </div>
      </div>
    </div>
  );
}
