import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { ToastProvider } from '@/components/Toast';
import { SeoMeta } from '@/components/SeoMeta';
import { ScrollToTop } from '@/components/ScrollToTop';
import HomePage from '@/pages/HomePage';
import ToolPage, { TOOL_ROUTES } from '@/pages/ToolPage';
import PlatformCalculatorPage, { PLATFORM_ROUTES } from '@/pages/PlatformCalculatorPage';
import SemanticCalculatorPage, { type SemanticPageRoute } from '@/pages/SemanticCalculatorPage';
import { SEMANTIC_ROUTES } from '@/lib/seoRoutes';
import GuidesPage from '@/pages/GuidesPage';
import AboutPage from '@/pages/AboutPage';
import ContactPage from '@/pages/ContactPage';
import PrivacyPage from '@/pages/PrivacyPage';
import TermsPage from '@/pages/TermsPage';
import DisclosurePage from '@/pages/DisclosurePage';
import FreeInvoiceGeneratorPage from '@/pages/FreeInvoiceGeneratorPage';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
    <AppProvider>
      <BrowserRouter>
        <SeoMeta />
        <ScrollToTop />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            {TOOL_ROUTES.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={<ToolPage route={route} />}
              />
            ))}
            {PLATFORM_ROUTES.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={<PlatformCalculatorPage route={route} />}
              />
            ))}
            {SEMANTIC_ROUTES.map((route: SemanticPageRoute) => (
              <Route
                key={route.path}
                path={route.path}
                element={<SemanticCalculatorPage route={route} />}
              />
            ))}
            <Route path="/guides" element={<GuidesPage />} />
            <Route path="/free-invoice-generator" element={<FreeInvoiceGeneratorPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/disclosure" element={<DisclosurePage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
    </ToastProvider>
  </StrictMode>
);
