import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';

export function AuthCallbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Completing authentication...');

  useEffect(() => {
    let active = true;

    const completeCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const res = await authService.processAuthCallback(searchParams, location.hash);

      if (!active) return;

      if (!res.ok || !res.data) {
        setStatus('error');
        setMessage(
          res.error || 'This authentication link is invalid or has expired. Please try again.'
        );
        return;
      }

      await refreshProfile();
      setStatus('success');
      setMessage(
        res.data.type === 'recovery'
          ? 'Recovery verified. Redirecting to update your password...'
          : 'Email confirmed! Redirecting to your portal...'
      );

      setTimeout(() => {
        if (active) {
          navigate(res.data!.redirectTo, { replace: true });
        }
      }, 600);
    };

    void completeCallback();

    return () => {
      active = false;
    };
  }, [location.search, location.hash, navigate, refreshProfile]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-light-surface dark:bg-obsidian text-light-on-surface dark:text-on-obsidian transition-colors duration-state-change">
      <header className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex items-center justify-between">
        <BrandLogo size="md" to="/" />
        <ThemeToggle size="md" />
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-lg py-gutter-xl">
        <section className="w-full max-w-md bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
          {status === 'verifying' && (
            <Loader2
              className="w-10 h-10 text-light-primary dark:text-electric-lime animate-spin"
              aria-hidden="true"
            />
          )}
          {status === 'success' && (
            <CheckCircle2
              className="w-10 h-10 text-light-on-success-tint dark:text-on-emerald-tint"
              aria-hidden="true"
            />
          )}
          {status === 'error' && (
            <AlertCircle
              className="w-10 h-10 text-light-on-error-tint dark:text-on-crimson-tint"
              aria-hidden="true"
            />
          )}

          <h1 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
            {status === 'verifying'
              ? 'Verifying Authentication'
              : status === 'success'
                ? 'Verification Complete'
                : 'Verification Failed'}
          </h1>

          <p className="font-body text-body-md text-light-muted dark:text-text-muted">{message}</p>

          {status === 'error' && (
            <Link
              to="/auth"
              className="mt-2 inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change"
            >
              Return to Sign In
            </Link>
          )}
        </section>
      </main>
    </div>
  );
}
