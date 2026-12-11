import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  LogOut,
  MailCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CandidateLoginPanel,
  EmployerLoginPanel,
  EmployerSignupPanel,
} from '../components/auth/AuthPanels';
import { CandidateSignupPanel } from '../components/auth/CandidateSignupPanel';
import { BrandLogo } from '../components/common/BrandLogo';
import { Modal } from '../components/common/Modal';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { getDashboardPathForRole } from '../services/authService';
import { AuthMode } from '../types';

interface AuthOnboardingPageProps {
  initialView?: 'default' | 'reset-password';
}

export function AuthOnboardingPage({ initialView = 'default' }: AuthOnboardingPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const {
    user,
    profile,
    role: activeRole,
    accountStatus,
    authLoading,
    profileLoading,
    authError,
    configError,
    isConfigured,
    isRecoveryMode,
    requestPasswordReset,
    updatePassword,
    resendConfirmation,
    logout,
    clearRecoveryMode,
  } = useAuth();

  const [role, setRole] = useState<'candidate' | 'employer'>('candidate');
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [feedback, setFeedback] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const [confirmationPending, setConfirmationPending] = useState<{
    email: string;
    message: string;
  } | null>(null);
  const [resendingConfirmation, setResendingConfirmation] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const inPasswordResetFlow = initialView === 'reset-password' || isRecoveryMode;

  useEffect(() => {
    if (inPasswordResetFlow || authLoading || profileLoading) return;
    if (user && profile && activeRole && accountStatus === 'active') {
      const state = location.state as { from?: { pathname?: string } } | null;
      const fromPath = state?.from?.pathname;
      const targetDashboard = getDashboardPathForRole(activeRole);
      const canReturnToFrom =
        fromPath &&
        ((activeRole === 'candidate' && fromPath.startsWith('/candidate')) ||
          (activeRole === 'employer' && fromPath.startsWith('/employer')) ||
          (activeRole === 'admin' && fromPath.startsWith('/admin')));

      navigate(canReturnToFrom ? fromPath : targetDashboard, { replace: true });
    }
  }, [
    inPasswordResetFlow,
    authLoading,
    profileLoading,
    user,
    profile,
    activeRole,
    accountStatus,
    location.state,
    navigate,
  ]);

  const handleFeedback = (message: string, type: 'success' | 'error') => {
    setFeedback({ message, type });
  };

  const handleResetSubmit = async () => {
    if (resetSubmitting) return;
    setResetSubmitting(true);
    try {
      const res = await requestPasswordReset(resetEmail);
      if (!res.ok) {
        const err = res.error || 'Please enter a valid email.';
        handleFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }
      setForgotOpen(false);
      setResetEmail('');
      const msg = res.data?.message || 'Password reset link sent to your email.';
      handleFeedback(msg, 'success');
      showToast(msg);
    } finally {
      setResetSubmitting(false);
    }
  };

  const handleUpdatePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (updatingPassword) return;

    if (newPassword.length < 8) {
      handleFeedback('New password must be at least 8 characters long.', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      handleFeedback('Passwords do not match.', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      const res = await updatePassword(newPassword);
      if (!res.ok) {
        const err = res.error || 'Unable to update password.';
        handleFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Password updated successfully!');
      if (res.data?.redirectTo && res.data.redirectTo !== '/auth') {
        navigate(res.data.redirectTo, { replace: true });
      } else {
        setAuthMode('login');
        handleFeedback('Password updated. Please sign in with your new password.', 'success');
        navigate('/auth', { replace: true });
      }
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!confirmationPending || resendingConfirmation) return;
    setResendingConfirmation(true);
    try {
      const res = await resendConfirmation(confirmationPending.email);
      if (!res.ok) {
        const err = res.error || 'Unable to resend confirmation email.';
        handleFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }
      const msg = res.data?.message || 'Verification email resent.';
      handleFeedback(msg, 'success');
      showToast(msg);
    } finally {
      setResendingConfirmation(false);
    }
  };

  const handleSignOutBlocked = async () => {
    await logout();
    clearRecoveryMode();
    setConfirmationPending(null);
    handleFeedback('Signed out successfully.', 'success');
    navigate('/auth', { replace: true });
  };

  const isBlockedSignedInUser =
    !inPasswordResetFlow &&
    !authLoading &&
    !profileLoading &&
    Boolean(user) &&
    (!profile || accountStatus === 'suspended');

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-x-hidden bg-light-surface dark:bg-obsidian text-light-on-surface dark:text-on-obsidian transition-colors duration-state-change">
      {/* Top Header */}
      <header className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <BrandLogo size="md" to="/" />

        <div className="flex items-center gap-gutter-sm">
          <div className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint border border-light-violet/30 dark:border-hyper-violet/40">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-md whitespace-nowrap">
              Built for Next-Gen Engineers
            </span>
          </div>
          <ThemeToggle size="md" />
        </div>
      </header>

      {/* Main Centered Workspace */}
      <main className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-md flex-1 flex flex-col items-center justify-center gap-gutter-lg">
        {/* Missing Supabase Configuration Error */}
        {!isConfigured && configError && (
          <div
            role="alert"
            className="w-full max-w-4xl px-gutter-md py-3 rounded-2xl border bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint border-light-error/40 dark:border-crimson-state/40 flex items-start gap-gutter-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md">Authentication Configuration Required</span>
              <span className="font-body text-body-sm">{configError}</span>
            </div>
          </div>
        )}

        {/* Hero Title & Controls */}
        {!inPasswordResetFlow && !isBlockedSignedInUser && !confirmationPending && (
          <div className="text-center flex flex-col items-center gap-gutter-md max-w-2xl">
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-on-obsidian text-balance">
              Your engineering career, synced.
            </h1>
            <p className="font-body text-body-lg text-light-muted dark:text-text-muted text-pretty">
              Students unlock AI-powered course picks, custom roadmaps, and 1-click internship
              applications. Companies publish roles and review top talent in one place.
            </p>

            {/* Account Role Toggle + Login/Sign Up Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              {/* Role Toggle Pill */}
              <div
                role="tablist"
                aria-label="Account role"
                className="inline-flex items-center p-1 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border gap-gutter-xs"
              >
                <button
                  role="tab"
                  aria-selected={role === 'candidate'}
                  type="button"
                  onClick={() => setRole('candidate')}
                  className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-2 rounded-full transition duration-state-change whitespace-nowrap ${
                    role === 'candidate'
                      ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                      : 'bg-transparent text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card'
                  }`}
                >
                  <GraduationCap className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="font-label text-label-lg">Candidate</span>
                </button>
                <button
                  role="tab"
                  aria-selected={role === 'employer'}
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-2 rounded-full transition duration-state-change whitespace-nowrap ${
                    role === 'employer'
                      ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                      : 'bg-transparent text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card'
                  }`}
                >
                  <Building2 className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="font-label text-label-lg">Employer</span>
                </button>
              </div>

              {/* Login / Sign Up Mode Pill */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="inline-flex items-center p-1 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border gap-gutter-xs"
              >
                <button
                  role="tab"
                  aria-selected={authMode === 'login'}
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-gutter-md py-2 rounded-full transition duration-state-change whitespace-nowrap ${
                    authMode === 'login'
                      ? 'bg-light-elevated dark:bg-bento-elevated text-light-on-elevated dark:text-on-bento-elevated border border-light-border dark:border-bento-border'
                      : 'bg-transparent text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card'
                  }`}
                >
                  <span className="font-label text-label-md">Log In</span>
                </button>
                <button
                  role="tab"
                  aria-selected={authMode === 'signup'}
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-gutter-md py-2 rounded-full transition duration-state-change whitespace-nowrap ${
                    authMode === 'signup'
                      ? 'bg-light-elevated dark:bg-bento-elevated text-light-on-elevated dark:text-on-bento-elevated border border-light-border dark:border-bento-border'
                      : 'bg-transparent text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card'
                  }`}
                >
                  <span className="font-label text-label-md">Sign Up</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Banner */}
        {feedback && (
          <div
            role="alert"
            className={`w-full max-w-4xl px-gutter-md py-3 rounded-2xl border flex items-center justify-between gap-gutter-sm ${
              feedback.type === 'error'
                ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint border-light-error/40 dark:border-crimson-state/40'
                : 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint border-light-success/40 dark:border-emerald-state/40'
            }`}
          >
            <div className="flex items-center gap-gutter-sm">
              {feedback.type === 'error' ? (
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span className="font-body text-body-md">{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss message"
              className="p-1 rounded-full hover:opacity-75"
            >
              <X className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Suspended or Missing Profile State */}
        {isBlockedSignedInUser ? (
          <section className="w-full max-w-md bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col gap-gutter-md text-center items-center">
            <AlertCircle
              className="w-10 h-10 text-light-on-error-tint dark:text-on-crimson-tint"
              aria-hidden="true"
            />
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              {accountStatus === 'suspended' ? 'Account Suspended' : 'Profile Setup Incomplete'}
            </h2>
            <p className="font-body text-body-md text-light-muted dark:text-text-muted">
              {authError ||
                'Your session cannot access a portal because your account profile is missing or suspended.'}
            </p>
            <button
              type="button"
              onClick={handleSignOutBlocked}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </section>
        ) : inPasswordResetFlow ? (
          /* Password Recovery Update Form */
          <section className="w-full max-w-md">
            <form
              onSubmit={handleUpdatePasswordSubmit}
              className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col gap-gutter-md"
            >
              <header className="flex items-start justify-between gap-gutter-md">
                <div>
                  <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint mb-1">
                    Account Recovery
                  </p>
                  <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
                    Set New Password
                  </h2>
                </div>
                <span className="w-10 h-10 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-center text-light-on-violet-tint dark:text-on-violet-tint shrink-0">
                  <KeyRound className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>

              {!user && !authLoading && (
                <p className="font-body text-body-sm text-light-on-error-tint dark:text-on-crimson-tint">
                  Open this page from a valid Supabase password reset email link to update your
                  password.
                </p>
              )}

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
                  New Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                    required
                    className="w-full pl-gutter-md pr-12 py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-muted dark:text-text-muted"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
                  Confirm New Password
                </span>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  required
                  className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
                />
              </label>

              <button
                type="submit"
                disabled={updatingPassword || !user || !isConfigured}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90 transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updatingPassword && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span className="font-label text-label-lg">
                  {updatingPassword ? 'Updating Password...' : 'Update Password'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearRecoveryMode();
                  navigate('/auth', { replace: true });
                }}
                className="text-center font-label text-label-md text-light-muted dark:text-text-muted hover:underline"
              >
                Back to Sign In
              </button>
            </form>
          </section>
        ) : confirmationPending ? (
          /* Email Confirmation Pending State */
          <section className="w-full max-w-md bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="w-12 h-12 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint flex items-center justify-center">
              <MailCheck className="w-6 h-6" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              Confirm Your Email
            </h2>
            <p className="font-body text-body-md text-light-muted dark:text-text-muted">
              {confirmationPending.message}
            </p>
            <p className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Sent to: {confirmationPending.email}
            </p>
            <div className="w-full flex flex-col gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resendingConfirmation}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change disabled:opacity-50"
              >
                {resendingConfirmation && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {resendingConfirmation ? 'Resending Email...' : 'Resend Confirmation Email'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmationPending(null);
                  setAuthMode('login');
                }}
                className="w-full py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-card dark:text-on-bento-card font-label text-label-md hover:opacity-90"
              >
                Continue to Log In
              </button>
            </div>
          </section>
        ) : (
          /* Active Auth Panel */
          <>
            {role === 'candidate' && authMode === 'signup' && (
              <CandidateSignupPanel
                onSuccessRedirect={(path) => navigate(path, { replace: true })}
                onConfirmationPending={(email, message) =>
                  setConfirmationPending({ email, message })
                }
                onFeedback={handleFeedback}
              />
            )}
            {role === 'candidate' && authMode === 'login' && (
              <CandidateLoginPanel
                onSuccessRedirect={(path) => navigate(path, { replace: true })}
                onForgotPassword={() => setForgotOpen(true)}
                onFeedback={handleFeedback}
              />
            )}
            {role === 'employer' && authMode === 'login' && (
              <EmployerLoginPanel
                onSuccessRedirect={(path) => navigate(path, { replace: true })}
                onForgotPassword={() => setForgotOpen(true)}
                onSwitchToSignup={() => setAuthMode('signup')}
                onFeedback={handleFeedback}
              />
            )}
            {role === 'employer' && authMode === 'signup' && (
              <EmployerSignupPanel
                onSuccessRedirect={(path) => navigate(path, { replace: true })}
                onConfirmationPending={(email, message) =>
                  setConfirmationPending({ email, message })
                }
                onFeedback={handleFeedback}
              />
            )}
          </>
        )}
      </main>

      {/* Subtle Footer with Restricted Admin Access Link */}
      <footer className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm text-light-muted dark:text-text-subtle">
        <span className="font-body text-body-sm">
          CareerSync · Direct Student-to-Engineering-Team Network
        </span>
        <div className="flex items-center gap-gutter-md">
          <Link to="/admin/dashboard" className="hover:underline font-body text-body-sm">
            Authorized Admin Console
          </Link>
          <span className="font-body text-body-sm">v2.5 · Dark &amp; Light</span>
        </div>
      </footer>

      {/* Forgot Password Dialog */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        maxWidthClass="max-w-md"
      >
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Enter your registered email to receive a password reset link.
        </p>
        <input
          type="email"
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
          placeholder="you@domain.com"
          className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
        />
        <button
          type="button"
          onClick={handleResetSubmit}
          disabled={resetSubmitting || !isConfigured}
          className="w-full inline-flex items-center justify-center gap-gutter-xs py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change disabled:opacity-50"
        >
          {resetSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{resetSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
        </button>
      </Modal>
    </div>
  );
}
