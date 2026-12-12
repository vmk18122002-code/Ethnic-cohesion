import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, MessageCircleQuestion, BookOpen, Calculator, FileText, Building2, Phone,
  Baby, CreditCard, Car, ShieldCheck, ChevronsLeft, ChevronsRight, X, MessageSquarePlus,
} from 'lucide-react';
import { Logo } from './ui.jsx';
import { useLang } from '../context/LangContext.jsx';

export function useNav() {
  const { t } = useLang();
  return [
    {
      label: t('navMain'),
      items: [
        { to: '/app', icon: LayoutDashboard, label: t('navOverview'), end: true },
        { to: '/app/assistant', icon: MessageCircleQuestion, label: t('navAssistant') },
      ],
    },
    {
      label: t('navPassportGroup'),
      items: [
        { to: '/app/cases', icon: BookOpen, label: t('navGuide') },
        { to: '/app/fees', icon: Calculator, label: t('navFees') },
        { to: '/app/forms', icon: FileText, label: t('navForms') },
        { to: '/app/offices', icon: Building2, label: t('navOffices') },
        { to: '/app/contacts', icon: Phone, label: t('navContacts') },
        { to: '/app/feedback', icon: MessageSquarePlus, label: t('feedbackNavLabel') },
      ],
    },
    {
      label: t('navOtherGroup'),
      items: [
        { to: '/app/services/birth-certificate', icon: Baby, label: t('navBirth'), badge: t('soon') },
        { to: '/app/services/nic', icon: CreditCard, label: t('navNic'), badge: t('soon') },
        { to: '/app/services/driving-licence', icon: Car, label: t('navDriving'), badge: t('soon') },
        { to: '/app/services/police-clearance', icon: ShieldCheck, label: t('navPolice'), badge: t('soon') },
      ],
    },
  ];
}

export default function Sidebar({ collapsed, setCollapsed, mobile, open, setOpen }) {
  const nav = useNav();
  const mini = collapsed && !mobile;

  const panel = (
    <motion.aside
      className="sidebar"
      initial={mobile ? { x: '-100%' } : false}
      animate={mobile ? { x: 0, width: 280 } : { width: mini ? 84 : 272 }}
      exit={mobile ? { x: '-100%' } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
    >
      <div className="sidebar-head">
        <NavLink to="/" aria-label="PublicHelp LK home"><Logo compact={mini} /></NavLink>
        {mobile ? (
          <button className="collapse-btn" onClick={() => setOpen(false)} aria-label="Close menu"><X size={16} /></button>
        ) : (
          !mini && <button className="collapse-btn" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar"><ChevronsLeft size={16} /></button>
        )}
      </div>
      {mini && (
        <div style={{ padding: '0 26px 6px' }}>
          <button className="collapse-btn" onClick={() => setCollapsed(false)} aria-label="Expand sidebar"><ChevronsRight size={16} /></button>
        </div>
      )}

      <nav className="sidebar-scroll">
        {nav.map((group, gi) => (
          <div key={group.label}>
            <div className="side-label" style={{ opacity: mini ? 0 : 1, height: mini ? 18 : undefined, padding: mini ? '8px 0' : undefined }}>
              {mini ? '' : group.label}
            </div>
            {group.items.map((item, i) => (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * (gi * 3 + i) }}
              >
                <NavLink
                  to={item.to}
                  end={item.end}
                  title={mini ? item.label : undefined}
                  onClick={() => mobile && setOpen(false)}
                  className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
                  style={mini ? { justifyContent: 'center' } : undefined}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <motion.span layoutId={mobile ? 'side-active-m' : 'side-active'} className="active-bg" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                      <item.icon size={19} />
                      {!mini && <span>{item.label}</span>}
                      {!mini && item.badge && <span className="badge">{item.badge}</span>}
                    </>
                  )}
                </NavLink>
              </motion.div>
            ))}
          </div>
        ))}
      </nav>

      {mobile && (
        <div style={{ padding: '10px 14px 18px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <NavLink to="/admin" onClick={() => setOpen(false)} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
            {({ isActive }) => (
              <>
                {isActive && <span className="active-bg" />}
                <ShieldCheck size={19} />
                <span>Admin</span>
              </>
            )}
          </NavLink>
        </div>
      )}
    </motion.aside>
  );

  if (!mobile) return panel;
  return (
    <AnimatePresence>
      {open && <motion.div key="backdrop" className="sidebar-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}
      {open && <motion.div key="panel">{panel}</motion.div>}
    </AnimatePresence>
  );
}
