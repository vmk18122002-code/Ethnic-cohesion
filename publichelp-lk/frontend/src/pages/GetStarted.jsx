import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LangSwitch, Logo, fadeUp, stagger } from '../components/ui.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function GetStarted() {
  const { t } = useLang();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="hero dark" style={{ minHeight: '100vh' }}>
      <div className="hero-grid-bg" />
      <div className="blob blob-1" /><div className="blob blob-2" /><div className="blob blob-3" />
      <div className="container" style={{ position: 'relative', paddingTop: 28 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <Link to="/" className="row muted small" style={{ color: '#aeb6c9', fontWeight: 600 }}><ArrowLeft size={16} /> {t('homeWord')}</Link>
          <LangSwitch light id="getstarted-lang" />
        </div>

        <motion.div
          className="cta"
          style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
          variants={stagger(0.1)} initial="hidden" animate="show"
        >
          <motion.h2 variants={fadeUp}>{t('ctaTitle')}</motion.h2>
          <motion.p variants={fadeUp}>{t('ctaBody')}</motion.p>
          <motion.div variants={fadeUp} className="row" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/app" className="btn btn-white btn-lg">{t('getStarted')} <ArrowRight size={17} /></Link>
            <a href="tel:1962" className="btn btn-ghost-dark btn-lg">{t('notClear')}</a>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
