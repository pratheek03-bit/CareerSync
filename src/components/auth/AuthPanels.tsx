import React, { useState } from 'react';
import { Building2, Eye, EyeOff, GraduationCap, Loader2, Lock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import { AuthEmployerSignupPayload } from '../../types';

interface CandidateLoginPanelProps {
  onSuccessRedirect: (path: string) => void;
  onForgotPassword: () => void;
  onFeedback: (message: string, type: 'success' | 'error') => void;
}

export function CandidateLoginPanel({
  onSuccessRedirect,
  onForgotPassword,
  onFeedback,
}: CandidateLoginPanelProps) {
  const { login, resendConfirmation, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [resending, setResending] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setNeedsConfirmation(false);
    try {
      const res = await login(email, password);
      if (!res.ok || !res.data) {
        const err = res.error || 'Unable to sign in.';
        if (err.toLowerCase().includes('confirm your email')) {
          setNeedsConfirmation(true);
        }
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      if (res.data.redirectTo) {
        showToast('Signed in successfully');
        onSuccessRedirect(res.data.redirectTo);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resending || !email.trim()) return;
    setResending(true);
    try {
      const res = await resendConfirmation(email);
      if (!res.ok) {
        const err = res.error || 'Unable to resend confirmation email.';
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }
      const msg = res.data?.message || 'Confirmation email resent.';
      onFeedback(msg, 'success');
      showToast(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <section className="w-full max-w-md">
      <form
        onSubmit={handleLogin}
        className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col gap-gutter-md"
      >
        <header className="flex items-start justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint mb-1">
              Candidate Portal
            </p>
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              Student Sign In
            </h2>
          </div>
          <span className="w-10 h-10 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-center text-light-on-violet-tint dark:text-on-violet-tint shrink-0">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </span>
        </header>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
            Email Address
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            autoComplete="email"
            required
            className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
          />
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Password
            </span>
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-light-on-violet-tint dark:text-on-violet-tint hover:underline font-label text-label-md"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full pl-gutter-md pr-12 py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
              className="absolute right-3 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-muted dark:text-text-muted"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Eye className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !isConfigured}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90 transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span className="font-label text-label-lg">
            {submitting ? 'Signing In...' : 'Sign In to Candidate Portal →'}
          </span>
        </button>

        {needsConfirmation && (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="text-center font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint hover:underline disabled:opacity-50"
          >
            {resending ? 'Resending confirmation email...' : 'Resend confirmation email'}
          </button>
        )}
      </form>
    </section>
  );
}

interface EmployerLoginPanelProps {
  onSuccessRedirect: (path: string) => void;
  onForgotPassword: () => void;
  onSwitchToSignup: () => void;
  onFeedback: (message: string, type: 'success' | 'error') => void;
}

export function EmployerLoginPanel({
  onSuccessRedirect,
  onForgotPassword,
  onSwitchToSignup,
  onFeedback,
}: EmployerLoginPanelProps) {
  const { login, resendConfirmation, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [resending, setResending] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setNeedsConfirmation(false);
    try {
      const res = await login(email, password);
      if (!res.ok || !res.data) {
        const err = res.error || 'Unable to sign in.';
        if (err.toLowerCase().includes('confirm your email')) {
          setNeedsConfirmation(true);
        }
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      if (res.data.redirectTo) {
        showToast('Signed in successfully');
        onSuccessRedirect(res.data.redirectTo);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resending || !email.trim()) return;
    setResending(true);
    try {
      const res = await resendConfirmation(email);
      if (!res.ok) {
        const err = res.error || 'Unable to resend confirmation email.';
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }
      const msg = res.data?.message || 'Confirmation email resent.';
      onFeedback(msg, 'success');
      showToast(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <section className="w-full max-w-xl">
      <form
        onSubmit={handleLogin}
        className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <header className="flex items-start justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint mb-1">
              Employer Portal
            </p>
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              Company Sign In
            </h2>
          </div>
          <span className="w-10 h-10 rounded-full bg-light-violet-tint dark:bg-violet-tint border border-light-violet/30 dark:border-hyper-violet/40 flex items-center justify-center text-light-on-violet-tint dark:text-on-violet-tint shrink-0">
            <Building2 className="w-5 h-5" aria-hidden="true" />
          </span>
        </header>

        <div className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Company Email
            </span>
            <div className="relative flex items-center">
              <Building2
                aria-hidden="true"
                className="w-5 h-5 text-light-muted dark:text-text-muted absolute left-4 pointer-events-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                inputMode="email"
                autoComplete="email"
                required
                className="w-full pl-11 pr-gutter-md py-3 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
              />
            </div>
          </label>

          <div className="flex flex-col gap-gutter-xs w-full">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
                Password
              </span>
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-light-on-violet-tint dark:text-on-violet-tint hover:underline font-label text-label-md"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center">
              <Lock
                aria-hidden="true"
                className="w-5 h-5 text-light-muted dark:text-text-muted absolute left-4 pointer-events-none"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full pl-11 pr-12 py-3 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-muted dark:text-text-muted"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Eye className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90 transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span className="font-label text-label-lg">
              {submitting ? 'Signing In...' : 'Sign In to Employer Hub →'}
            </span>
          </button>

          {needsConfirmation && (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-center font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint hover:underline disabled:opacity-50"
            >
              {resending ? 'Resending confirmation email...' : 'Resend confirmation email'}
            </button>
          )}

          <div className="flex items-center justify-center pt-gutter-xs">
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="text-light-on-violet-tint dark:text-on-violet-tint hover:underline font-label text-label-md"
            >
              New company? Create Employer Account
            </button>
          </div>

          <p className="font-body text-body-sm text-light-muted dark:text-text-subtle text-center">
            Sign in with your verified company email &amp; password.
          </p>
        </div>
      </form>
    </section>
  );
}

interface EmployerSignupPanelProps {
  onSuccessRedirect: (path: string) => void;
  onConfirmationPending: (email: string, message: string) => void;
  onFeedback: (message: string, type: 'success' | 'error') => void;
}

export function EmployerSignupPanel({
  onSuccessRedirect,
  onConfirmationPending,
  onFeedback,
}: EmployerSignupPanelProps) {
  const { signupEmployer, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<AuthEmployerSignupPayload>({
    fullName: '',
    workEmail: '',
    password: '',
    companyName: '',
    website: '',
    industry: '',
    companySize: '51–200',
    description: '',
    acceptedTerms: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const res = await signupEmployer(form);
      if (!res.ok || !res.data) {
        const err = res.error || 'Unable to register company.';
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      if (res.data.status === 'confirmation_required') {
        const msg =
          res.data.message ||
          'Employer account created! Please confirm your work email before signing in.';
        onFeedback(msg, 'success');
        showToast('Confirmation email sent!');
        onConfirmationPending(form.workEmail.trim(), msg);
        return;
      }

      if (res.data.redirectTo) {
        showToast('Employer account created!');
        onSuccessRedirect(res.data.redirectTo);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full max-w-4xl">
      <form
        onSubmit={handleSubmit}
        className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col gap-gutter-md"
      >
        <header className="flex items-start justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint mb-1">
              Employer Registration
            </p>
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              Register Your Engineering Team
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-muted dark:text-text-muted font-label text-label-md shrink-0">
            Verification Required
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Full Name
            </span>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Ananya Iyer"
              required
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Official Work Email
            </span>
            <input
              type="email"
              value={form.workEmail}
              onChange={(e) => setForm({ ...form, workEmail: e.target.value })}
              placeholder="ananya@company.com"
              autoComplete="email"
              required
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Password
            </span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              required
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Company Name
            </span>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Sarvam AI Labs"
              required
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Company Website
            </span>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://sarvam.ai"
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
                Industry
              </span>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="AI & Cloud"
                className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
                Company Size
              </span>
              <select
                value={form.companySize}
                onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
              >
                <option>1–50</option>
                <option>51–200</option>
                <option>201–1000</option>
                <option>1000+</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-gutter-xs md:col-span-2">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Company Description &amp; Contact
            </span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe your engineering mission and hiring contact phone/email..."
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
        </div>

        <footer className="pt-gutter-sm border-t border-light-border dark:border-bento-border flex flex-wrap items-center justify-between gap-gutter-md">
          <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}
              className="rounded bg-light-elevated dark:bg-bento-elevated border-light-border dark:border-outline-strong text-light-primary dark:text-electric-lime focus:ring-0"
            />
            <span className="font-body text-body-sm text-light-muted dark:text-text-muted">
              I agree to Employer Verification Terms
            </span>
          </label>
          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90 transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span className="font-label text-label-lg">
              {submitting ? 'Creating Account...' : 'Create Employer Account →'}
            </span>
          </button>
        </footer>
      </form>
    </section>
  );
}
