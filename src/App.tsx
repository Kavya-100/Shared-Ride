import { useCallback, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { CreateRidePage } from './pages/CreateRidePage';
import { DashboardPage } from './pages/DashboardPage';
import { FindRidePage } from './pages/FindRidePage';
import { HomePage } from './pages/HomePage';
import { SafetyPage } from './pages/SafetyPage';
import {
  clearCognitoSession,
  getStoredCognitoSession,
  parseHostedUiHashCallback,
} from './services/cognito';
import type {
  AppRoute,
  CognitoSession,
  Ride,
  RideFilterParams,
  ToastMessage,
  ToastVariant,
} from './types/ride';

const THEME_STORAGE_KEY = 'sharedride_theme';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [session, setSession] = useState<CognitoSession | null>(
    () => parseHostedUiHashCallback() ?? getStoredCognitoSession()
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchFilters, setSearchFilters] = useState<RideFilterParams>({});
  const [createPrefill, setCreatePrefill] = useState<{
    pickup: string;
    destination: string;
  } | null>(null);
  const [createdRideIds, setCreatedRideIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description: string, variant: ToastVariant = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSearch = (filters: RideFilterParams) => {
    setSearchFilters(filters);
    setRoute('find');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrefillCreate = (pickup: string, destination: string) => {
    setCreatePrefill({ pickup, destination });
    setRoute('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRideCreated = (ride: Ride) => {
    setCreatedRideIds((prev) => [ride.rideId, ...prev]);
  };

  const handleSignOut = () => {
    clearCognitoSession();
    setSession(null);
    notify('Signed out', 'Your campus session has been cleared.', 'info');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1426] dark:text-slate-100">
      <Navbar
        activeRoute={route}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        session={session}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onQuickSearch={handleQuickSearch}
            onPrefillCreate={handlePrefillCreate}
          />
        )}

        {route === 'find' && (
          <FindRidePage
            initialFilters={searchFilters}
            idToken={session?.idToken}
            onNavigate={handleNavigate}
            onPrefillCreate={handlePrefillCreate}
            onNotify={notify}
          />
        )}

        {route === 'create' && (
          <CreateRidePage
            prefill={createPrefill}
            idToken={session?.idToken}
            onNavigate={handleNavigate}
            onRideCreated={handleRideCreated}
            onNotify={notify}
          />
        )}

        {route === 'dashboard' && (
          <DashboardPage
            session={session}
            locallyCreatedRideIds={createdRideIds}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {route === 'safety' && <SafetyPage />}
      </main>

      <Footer onNavigate={handleNavigate} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(newSession) => setSession(newSession)}
        onNotify={notify}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
