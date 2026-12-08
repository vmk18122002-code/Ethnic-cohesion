import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BadgePlus, Baby, SearchX, Plane, MessageCircleQuestion, Info, Clock, CalendarCheck, Calculator } from 'lucide-react';
import { api } from '../api.js';
import { Page, fadeUp, stagger } from '../components/ui.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Overview() {
  const { t, lang } = useLang();
  const [offices, setOffices] = useState(null);

  const ACTIONS = [
    { key: 'newPassport', icon: BadgePlus, to: '/app/cases?category=new', text: t('actionNew') },
    { key: 'child', icon: Baby, to: '/app/cases?category=child', text: t('actionChild') },
    { key: 'lost', icon: SearchX, to: '/app/cases?category=lost', text: t('actionLost') },
    { key: 'abroad', icon: Plane, to: '/app/cases?category=abroad', text: t('actionAbroad') },
  ];

  useEffect(() => {
    api(`/passport/offices?lang=${lang}`).then((d) => setOffices(d.offices)).catch(() => {});
  }, [lang]);

  const hour = new Date().getHours();
  const greet = hour < 12 ? t('goodMorning') : hour < 17 ? t('goodAfternoon') : t('goodEvening');

  return (
    <Page>
      <motion.div className="welcome" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <span className="pill pill-dark"><CalendarCheck size={13} /> {t('passportChecked')}</span>
        <h2 className="mt-16">{greet} 👋</h2>
        <p>{t('overviewIntro')}</p>
        <div className="row wrap mt-24">
          <Link to="/app/assistant" className="btn btn-primary"><MessageCircleQuestion size={17} /> {t('askAssistantBtn')}</Link>
          <Link to="/app/fees" className="btn btn-ghost-dark"><Calculator size={17} /> {t('calcFees')}</Link>
        </div>
      </motion.div>

      <motion.div className="grid grid-4 mt-24" variants={stagger(0.08)} initial="hidden" animate="show">
        {ACTIONS.map((a) => (
          <motion.div key={a.key} variants={fadeUp}>
            <Link to={a.to} className="card action-card hover-lift" style={{ height: '100%' }}>
              <div className="icon-tile"><a.icon size={22} /></div>
              <div><h4>{t(a.key)}</h4><p className="muted small mt-8">{a.text}</p></div>
              <span className="go">{t('viewSteps')} <ArrowRight size={15} /></span>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-2 mt-24" style={{ alignItems: 'start' }}>
        <div className="card card-pad">
          <div className="row" style={{ fontWeight: 700, marginBottom: 12 }}><Info size={17} color="var(--blue-600)" /> {t('importantPoints')}</div>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }} className="small">
            {(offices?.general || []).map((g) => <li key={g}>{g}</li>)}
          </ul>
        </div>
        <div className="card card-pad">
          <div className="row" style={{ fontWeight: 700, marginBottom: 12 }}><Clock size={17} color="var(--blue-600)" /> {t('headOfficeHours')}</div>
          {(offices?.hours || []).filter((h) => h.office === offices.hours[0]?.office).map((h) => (
            <div key={h.service} className="row small" style={{ justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="muted">{h.service}</span><b>{h.hours}</b>
            </div>
          ))}
          <Link to="/app/offices" className="link small mt-16" style={{ display: 'inline-block' }}>{t('allOffices')}</Link>
        </div>
      </div>
    </Page>
  );
}
