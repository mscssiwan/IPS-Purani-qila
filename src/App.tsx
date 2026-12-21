import React, { useEffect, useState } from 'react';
import { DemoSwitcher } from './components/DemoSwitcher';
import { LoginModal } from './components/LoginModal';
import { ToastContainer } from './components/ToastContainer';
import { WaterRippleOverlay } from './components/WaterRippleOverlay';
import { SchoolProvider } from './context/SchoolContext';
import { AdminPanel } from './pages/AdminPanel';
import { ClerkPanel } from './pages/ClerkPanel';
import { PrincipalPanel } from './pages/PrincipalPanel';
import { PublicSite } from './pages/PublicSite';
import { StudentPanel } from './pages/StudentPanel';
import { TeacherPanel } from './pages/TeacherPanel';
import { AppRoute } from './types';

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'sys-admin') return 'sys-admin';
  if (raw === 'principal-desk') return 'principal-desk';
  if (raw === 'office-clerk') return 'office-clerk';
  if (raw === 'teacher') return 'teacher';
  if (raw === 'student') return 'student';
  return 'public';
}

function SchoolApp() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [loginMode, setLoginMode] = useState<'student' | 'teacher' | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute === 'public') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    } else {
      window.location.hash = `#/${nextRoute}`;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <>
      <div key={route} className="page-enter">
        {route === 'public' && <PublicSite onOpenLogin={setLoginMode} onNavigate={navigate} />}
        {route === 'sys-admin' && <AdminPanel onNavigate={navigate} />}
        {route === 'principal-desk' && <PrincipalPanel onNavigate={navigate} />}
        {route === 'office-clerk' && <ClerkPanel onNavigate={navigate} />}
        {route === 'teacher' && <TeacherPanel onNavigate={navigate} />}
        {route === 'student' && <StudentPanel onNavigate={navigate} />}
      </div>

      <WaterRippleOverlay isLightSurface={route !== 'public'} />

      <LoginModal
        mode={loginMode}
        onClose={() => setLoginMode(null)}
        onNavigate={navigate}
      />

      <DemoSwitcher currentRoute={route} onNavigate={navigate} />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <SchoolProvider>
      <SchoolApp />
    </SchoolProvider>
  );
}
