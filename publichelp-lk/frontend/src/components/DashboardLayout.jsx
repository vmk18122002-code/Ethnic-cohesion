import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { Menu, Search, Phone, ShieldCheck } from 'lucide-react';
import Sidebar, { useNav } from './Sidebar.jsx';
import { HelpFab, LangSwitch } from './ui.jsx';
import { useLang } from '../context/LangContext.jsx';

function useIsMobile(query = '(max-width: 1024px)') {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const fn = (e) => setMatch(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [query]);
  return match;
}

export default function DashboardLayout() {
  const { t } = useLang();
  const nav = useNav();
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const mobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('phlk_sidebar') === 'mini'; } catch { return false; }
  });
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const titles = useMemo(() => Object.fromEntries(nav.flatMap((g) => g.items.map((i) => [i.to, { title: i.label, group: g.label }]))), [nav]);

  useEffect(() => { try { localStorage.setItem('phlk_sidebar', collapsed ? 'mini' : 'full'); } catch { /* ignore */ } }, [collapsed]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);

  const path = location.pathname;
  const meta = titles[path]
    || (path.startsWith('/app/cases/') ? { title: t('caseWord'), group: t('navPassportGroup') } : null)
    || (path.startsWith('/app/services/') ? { title: t('comingSoon'), group: t('navOtherGroup') } : { title: 'PublicHelp LK', group: '' });

  const ask = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/app/assistant?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <div className="app-shell">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobile={mobile} open={open} setOpen={setOpen} />
      <div className="main" style={{ marginLeft: mobile ? 0 : collapsed ? 84 : 272 }}>
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
          <div>
            <div className="crumb">{meta.group}</div>
            <h1>{meta.title}</h1>
          </div>
          <form className="top-search" onSubmit={ask}>
            <Search size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('topSearchPlaceholder')} aria-label={t('navAssistant')} />
          </form>
          <div className="row" style={{ marginLeft: mobile ? 'auto' : 0 }}>
            <span className="hide-sm"><LangSwitch light id="top-lang" /></span>
            <Link to="/admin" className="btn btn-ghost btn-sm hide-sm" title="Admin"><ShieldCheck size={14} /> Admin</Link>
            <a href="tel:1962" className="btn btn-dark btn-sm hide-sm" title={t('notClear')}><Phone size={14} /> 1962</a>
          </div>
        </header>
        {outlet}
      </div>
      {mobile && <HelpFab />}
    </div>
  );
}
