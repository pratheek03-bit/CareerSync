import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { SkillChipsInput } from '../common/SkillChipsInput';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import { AuthCandidateSignupPayload } from '../../types';

interface CandidateSignupPanelProps {
  onSuccessRedirect: (path: string) => void;
  onConfirmationPending: (email: string, message: string) => void;
  onFeedback: (message: string, type: 'success' | 'error') => void;
}

export function CandidateSignupPanel({
  onSuccessRedirect,
  onConfirmationPending,
  onFeedback,
}: CandidateSignupPanelProps) {
  const { signupCandidate, verifyEmailOtp, resendConfirmation, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSentCount, setOtpSentCount] = useState(0);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('Computer Science & AI');
  const [graduationYear, setGraduationYear] = useState('2026');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [awaitingEmailVerification, setAwaitingEmailVerification] = useState(false);

  const buildPayload = (): AuthCandidateSignupPayload => ({
    email: email.trim(),
    password,
    otpCode: otpDigits.join(''),
    fullName: fullName.trim(),
    college: college.trim(),
    branch,
    graduationYear,
    linkedinUrl: linkedinUrl.trim(),
    githubUrl: githubUrl.trim(),
    skills,
    acceptedTerms,
  });

  const handleSendOrResendOtp = async () => {
    if (sendingOtp || submitting) return;
    setSendingOtp(true);

    try {
      if (awaitingEmailVerification) {
        const res = await resendConfirmation(email);
        if (!res.ok) {
          const err = res.error || 'Could not resend verification email.';
          onFeedback(err, 'error');
          showToast(err, 'error');
          return;
        }
        setOtpSentCount((c) => c + 1);
        const msg = res.data?.message || 'Verification email resent.';
        onFeedback(msg, 'success');
        showToast(msg);
        return;
      }

      // Initiate real Supabase signup so a genuine confirmation link / 6-digit OTP is emailed
      const res = await signupCandidate(buildPayload());
      if (!res.ok || !res.data) {
        const err = res.error || 'Complete your account & profile fields to receive a verification email.';
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      if (res.data.status === 'confirmation_required') {
        setAwaitingEmailVerification(true);
        setOtpSentCount((c) => c + 1);
        const msg =
          res.data.message ||
          'Verification email sent! Enter the 6-digit code from your email or click the confirmation link.';
        onFeedback(msg, 'success');
        showToast(msg);
        return;
      }

      if (res.data.redirectTo) {
        showToast('Account created! Welcome to CareerSync.');
        onSuccessRedirect(res.data.redirectTo);
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtpCode = async () => {
    const code = otpDigits.join('');
    if (code.length !== 6) {
      const msg = 'Please enter the 6-digit verification code sent to your email.';
      onFeedback(msg, 'error');
      showToast(msg, 'error');
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await verifyEmailOtp(email, code);
      if (!res.ok || !res.data) {
        const err = res.error || 'Verification failed.';
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      showToast('Email verified! Entering Candidate Portal...');
      if (res.data.redirectTo) {
        onSuccessRedirect(res.data.redirectTo);
      }
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleOtpChange = (idx: number, val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = cleaned;
    setOtpDigits(next);
    if (cleaned && idx < otpDigits.length - 1) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    if (submitting || verifyingOtp) return;

    if (awaitingEmailVerification) {
      if (otpDigits.join('').length === 6) {
        await handleVerifyOtpCode();
      } else {
        onConfirmationPending(
          email.trim(),
          'Please confirm your email via the link sent to your inbox or enter your 6-digit verification code.'
        );
      }
      return;
    }

    setSubmitting(true);
    try {
      const res = await signupCandidate(buildPayload());
      if (!res.ok || !res.data) {
        const err = res.error || 'Unable to create account.';
        onFeedback(err, 'error');
        showToast(err, 'error');
        return;
      }

      if (res.data.status === 'confirmation_required') {
        setAwaitingEmailVerification(true);
        setOtpSentCount((c) => c + 1);
        const msg =
          res.data.message ||
          'Check your email to confirm your account before accessing the Candidate Portal.';
        onFeedback(msg, 'success');
        showToast('Confirmation email sent!');
        onConfirmationPending(email.trim(), msg);
        return;
      }

      if (res.data.redirectTo) {
        showToast('Account created! Entering Candidate Portal...');
        onSuccessRedirect(res.data.redirectTo);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isBusy = submitting || sendingOtp || verifyingOtp || !isConfigured;

  return (
    <section className="w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
      {/* Left Card: Email + 6-Digit OTP Verification */}
      <article className="lg:col-span-5 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-md">
            <div>
              <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint mb-1">
                Step 01 · Instant Auth
              </p>
              <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
                Verify Student Email
              </h2>
            </div>
            <span className="w-10 h-10 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-center text-light-on-violet-tint dark:text-on-violet-tint shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Student Email
            </span>
            <div className="relative flex items-center">
              <Mail
                aria-hidden="true"
                className="w-5 h-5 text-light-muted dark:text-text-muted absolute left-4 pointer-events-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                inputMode="email"
                autoComplete="email"
                disabled={awaitingEmailVerification || submitting}
                className="w-full pl-11 pr-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:ring-1 focus:ring-light-primary dark:focus:ring-electric-lime focus:outline-none disabled:opacity-60"
              />
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Create Password
            </span>
            <div className="relative flex items-center">
              <Lock
                aria-hidden="true"
                className="w-5 h-5 text-light-muted dark:text-text-muted absolute left-4 pointer-events-none"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                disabled={awaitingEmailVerification || submitting}
                className="w-full pl-11 pr-12 py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:ring-1 focus:ring-light-primary dark:focus:ring-electric-lime focus:outline-none disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-muted dark:text-text-muted hover:text-light-on-elevated dark:hover:text-on-bento-elevated"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Eye className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button
            type="button"
            onClick={handleSendOrResendOtp}
            disabled={isBusy}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90 active:scale-[0.98] transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendingOtp ? (
              <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <Zap className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
            <span className="font-label text-label-lg">
              {sendingOtp
                ? 'Sending Verification...'
                : awaitingEmailVerification
                  ? 'Resend Verification Email'
                  : otpSentCount > 0
                    ? 'OTP Resent ✓'
                    : 'Send 6-Digit OTP'}
            </span>
          </button>

          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-border dark:border-bento-border">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
                Enter 6-Digit OTP
              </span>
              <span className="font-label text-label-md text-light-on-success-tint dark:text-on-emerald-tint tabular-nums">
                {awaitingEmailVerification ? 'Check inbox for code or link' : 'Optional after signup'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-gutter-sm" role="group" aria-label="6-digit verification code">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  maxLength={1}
                  inputMode="numeric"
                  value={digit}
                  placeholder="·"
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  aria-label={`OTP digit ${idx + 1}`}
                  className={`w-full h-11 text-center rounded-xl bg-light-elevated dark:bg-bento-elevated border ${
                    digit
                      ? 'border-light-primary/60 dark:border-electric-lime/60'
                      : 'border-light-border dark:border-bento-border'
                  } text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle font-headline text-headline-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime`}
                />
              ))}
            </div>
            {awaitingEmailVerification && (
              <button
                type="button"
                onClick={handleVerifyOtpCode}
                disabled={verifyingOtp || otpDigits.join('').length !== 6}
                className="mt-2 w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-card dark:text-on-bento-card font-label text-label-md hover:opacity-90 disabled:opacity-50"
              >
                {verifyingOtp ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{verifyingOtp ? 'Verifying Code...' : 'Verify 6-Digit Code'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border">
          <Shield
            className="w-[18px] h-[18px] text-light-on-success-tint dark:text-on-emerald-tint shrink-0"
            aria-hidden="true"
          />
          <span className="font-body text-body-sm text-light-muted dark:text-text-muted">
            Verified session · Syncs with 1-Click Apply
          </span>
        </div>
      </article>

      {/* Right Card: Candidate Profile Setup */}
      <article className="lg:col-span-7 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <header className="flex items-start justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-md text-light-on-lime-tint dark:text-on-lime-tint mb-1">
              Step 02 · Candidate Profile
            </p>
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              Enable 1-Click Apply
            </h2>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint border border-light-success/30 dark:border-emerald-state/40 shrink-0">
            <BadgeCheck className="w-[15px] h-[15px]" aria-hidden="true" />
            <span className="font-label text-label-md">Saved Once</span>
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Full Name
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter full name"
              required
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              College / University
            </span>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. NIT Trichy"
              required
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Engineering Branch
            </span>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            >
              <option>Computer Science &amp; AI</option>
              <option>Electronics &amp; Embedded Systems</option>
              <option>Information Technology</option>
              <option>Mechanical &amp; Core Engineering</option>
              <option>Electrical Engineering</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              Graduation Year
            </span>
            <select
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md tabular-nums focus:border-light-primary dark:focus:border-electric-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            >
              <option>2026</option>
              <option>2027</option>
              <option>2028</option>
              <option>2025</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              LinkedIn URL (Optional)
            </span>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs w-full">
            <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
              GitHub URL (Optional)
            </span>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-md focus:border-light-primary dark:focus:border-electric-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </label>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-card dark:text-on-bento-card">
            Technical Skills
          </span>
          <SkillChipsInput skills={skills} onChange={setSkills} />
        </div>

        <div className="pt-gutter-sm border-t border-light-border dark:border-bento-border flex flex-wrap items-center justify-between gap-gutter-md">
          <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="rounded bg-light-elevated dark:bg-bento-elevated border-light-border dark:border-outline-strong text-light-primary dark:text-electric-lime focus:ring-0"
            />
            <span className="font-body text-body-sm text-light-muted dark:text-text-muted">
              I agree to CareerSync Terms &amp; Privacy Policy
            </span>
          </label>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90 transition duration-state-change whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
            <span className="font-label text-label-lg">
              {submitting ? 'Creating Account...' : 'Create Account & Enter'}
            </span>
          </button>
        </div>
      </article>
    </section>
  );
}
