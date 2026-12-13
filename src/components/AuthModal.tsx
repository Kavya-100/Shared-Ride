import { useEffect, useState } from 'react';
import { AlertCircle, ExternalLink, KeyRound, Mail, ShieldCheck, User, X } from 'lucide-react';
import {
  buildCognitoHostedUiUrl,
  confirmSignUpWithCognito,
  getCampusDomainsFromEnv,
  getCognitoConfig,
  isCognitoConfigured,
  signInWithCognito,
  signUpWithCognito,
} from '../services/cognito';
import type { CognitoSession } from '../types/ride';
import { getAllowedCampusDomains, validateCampusEmail } from '../utils/rideLogic';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (session: CognitoSession) => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

type AuthTab = 'signin' | 'register' | 'confirm';

export function AuthModal({ isOpen, onClose, onAuthenticated, onNotify }: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cognitoReady = isCognitoConfigured();
  const cognitoConfig = getCognitoConfig();
  const hostedUiUrl = buildCognitoHostedUiUrl();
  const allowedDomains = getCampusDomainsFromEnv()?.length
    ? getCampusDomainsFromEnv()!
    : getAllowedCampusDomains();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetMessages = () => {
    setErrorMessage(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const emailCheck = validateCampusEmail(email, allowedDomains);
    if (!emailCheck.valid) {
      setErrorMessage(emailCheck.error ?? 'Invalid campus email.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }

    if (!cognitoReady) {
      setErrorMessage(
        'Amazon Cognito is not configured yet. Add VITE_COGNITO_REGION and VITE_COGNITO_CLIENT_ID to .env.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const session = await signInWithCognito(email, password);
      onAuthenticated(session);
      onNotify('Signed in with Campus ID', `Authenticated as ${session.user.email}`, 'success');
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in with Cognito.';
      setErrorMessage(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (fullName.trim().length < 2) {
      setErrorMessage('Enter your full name.');
      return;
    }

    const emailCheck = validateCampusEmail(email, allowedDomains);
    if (!emailCheck.valid) {
      setErrorMessage(emailCheck.error ?? 'Invalid campus email.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters with uppercase, lowercase, and numbers.');
      return;
    }

    if (!cognitoReady) {
      setErrorMessage(
        'Amazon Cognito is not configured yet. Add VITE_COGNITO_REGION and VITE_COGNITO_CLIENT_ID to .env.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await signUpWithCognito(email, password, fullName);
      if (result.userConfirmed) {
        onNotify('Account created', 'You can now sign in with your campus email.', 'success');
        setTab('signin');
      } else {
        onNotify(
          'Verification code sent',
          `Check ${result.deliveryDestination ?? email} for your Cognito verification code.`,
          'info'
        );
        setTab('confirm');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to register with Cognito.';
      setErrorMessage(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCode = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const emailCheck = validateCampusEmail(email, allowedDomains);
    if (!emailCheck.valid) {
      setErrorMessage(emailCheck.error ?? 'Invalid campus email.');
      return;
    }

    if (!confirmationCode.trim()) {
      setErrorMessage('Enter the 6-digit verification code sent to your campus email.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmSignUpWithCognito(email, confirmationCode);
      onNotify('Campus email verified', 'Your account is confirmed. Sign in to continue.', 'success');
      setTab('signin');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Verification failed.';
      setErrorMessage(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1426]/65 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111C33]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Amazon Cognito Campus Auth
            </p>
            <h2
              id="auth-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#0B1426] dark:text-white"
            >
              {tab === 'signin'
                ? 'Sign in with Campus Email'
                : tab === 'register'
                  ? 'Register Campus Account'
                  : 'Verify Campus Email'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented Auth Mode Tabs */}
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#0B1426]">
          <button
            type="button"
            onClick={() => {
              setTab('signin');
              resetMessages();
            }}
            className={`min-h-[36px] rounded-md px-2 text-xs font-semibold transition-colors ${
              tab === 'signin'
                ? 'bg-white text-[#0B1426] shadow-xs dark:bg-[#111C33] dark:text-white'
                : 'text-slate-600 hover:text-[#0B1426] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              resetMessages();
            }}
            className={`min-h-[36px] rounded-md px-2 text-xs font-semibold transition-colors ${
              tab === 'register'
                ? 'bg-white text-[#0B1426] shadow-xs dark:bg-[#111C33] dark:text-white'
                : 'text-slate-600 hover:text-[#0B1426] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('confirm');
              resetMessages();
            }}
            className={`min-h-[36px] rounded-md px-2 text-xs font-semibold transition-colors ${
              tab === 'confirm'
                ? 'bg-white text-[#0B1426] shadow-xs dark:bg-[#111C33] dark:text-white'
                : 'text-slate-600 hover:text-[#0B1426] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Verify Code
          </button>
        </div>

        {/* Honest Cognito Config Status Banner */}
        {!cognitoReady && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-200">
            <p className="font-semibold">Cognito environment variables not configured</p>
            <p className="mt-1">
              Set <span className="font-mono">VITE_COGNITO_REGION</span> and{' '}
              <span className="font-mono">VITE_COGNITO_CLIENT_ID</span> in{' '}
              <span className="font-mono">.env</span> to enable live AWS Cognito sign-in. Ride
              search &amp; creation continue to use <span className="font-mono">VITE_API_URL</span>.
            </p>
          </div>
        )}

        {cognitoReady && (
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>
              Pool region: <span className="font-mono">{cognitoConfig.region}</span>
            </span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {tab === 'signin' && (
          <form onSubmit={handleSignIn} className="mt-4 space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-signin-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Campus Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-signin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="rollnumber@kiit.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-signin-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-signin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
            >
              {submitting ? 'Signing in...' : 'Sign In via Cognito'}
            </button>

            {hostedUiUrl && (
              <a
                href={hostedUiUrl}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Continue with Cognito Hosted UI</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="mt-4 space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-register-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Aarav Mohanty"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-register-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Campus Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="student@kiit.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Accepted domains: {allowedDomains.map((d) => `@${d}`).join(', ')}
              </p>
            </div>

            <div>
              <label
                htmlFor="auth-register-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Create Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min 8 chars, mixed case & number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
            >
              {submitting ? 'Creating account...' : 'Register Campus Account'}
            </button>
          </form>
        )}

        {tab === 'confirm' && (
          <form onSubmit={handleConfirmCode} className="mt-4 space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-confirm-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Campus Email
              </label>
              <input
                id="auth-confirm-email"
                type="email"
                placeholder="student@kiit.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="auth-confirm-code"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Verification Code
              </label>
              <input
                id="auth-confirm-code"
                type="text"
                inputMode="numeric"
                placeholder="6-digit Cognito code"
                value={confirmationCode}
                onChange={(e) => setConfirmationCode(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-[#0B1426] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
            >
              {submitting ? 'Verifying...' : 'Confirm Campus Email'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
