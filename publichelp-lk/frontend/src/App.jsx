import { Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import Overview from './pages/Overview.jsx';
import Assistant from './pages/Assistant.jsx';
import Cases from './pages/Cases.jsx';
import CaseDetail from './pages/CaseDetail.jsx';
import Fees from './pages/Fees.jsx';
import { Forms, Offices, Contacts } from './pages/Info.jsx';
import { FeedbackHistory } from './components/Feedback.jsx';
import { ComingSoon, NotFound } from './pages/Misc.jsx';
import AdminGate from './pages/admin/AdminGate.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminHome from './pages/admin/AdminHome.jsx';
import AdminCaseEditor from './pages/admin/AdminCaseEditor.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Overview />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="cases" element={<Cases />} />
        <Route path="cases/:id" element={<CaseDetail />} />
        <Route path="fees" element={<Fees />} />
        <Route path="forms" element={<Forms />} />
        <Route path="offices" element={<Offices />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="feedback" element={<FeedbackHistory />} />
        <Route path="services/:slug" element={<ComingSoon />} />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminGate><AdminHome /></AdminGate>} />
        <Route path="new" element={<AdminCaseEditor />} />
        <Route path="case/:id" element={<AdminCaseEditor />} />
        <Route path="pending/:id" element={<AdminGate><AdminCaseEditor reviewMode /></AdminGate>} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
