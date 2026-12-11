import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/layout/ErrorBoundary.jsx';
import SiteLayout from './components/layout/SiteLayout.jsx';
import Home from './pages/Home.jsx';

const Platform = lazy(() => import('./pages/Platform.jsx'));
const Solutions = lazy(() => import('./pages/Solutions.jsx'));
const Pricing = lazy(() => import('./pages/Pricing.jsx'));
const Docs = lazy(() => import('./pages/Docs.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const Terms = lazy(() => import('./pages/Terms.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="platform" element={<Platform />} />
          <Route path="solutions" element={<Solutions />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="docs" element={<Docs />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
