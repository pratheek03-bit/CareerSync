import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathForRole } from '../../services/authService';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    profile,
    role,
    accountStatus,
    authLoading,
    profileLoading,
    authError,
    isConfigured,
    logout,
  } = useAuth();

  if (!isConfigured) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex flex-col items-center justify-center gap-gutter-sm px-gutter-lg">
        <Loader2
          className="w-8 h-8 text-light-primary dark:text-electric-lime animate-spin"
          aria-hidden="true"
        />
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Verifying authenticated session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  if (!profile || accountStatus === 'suspended') {
    const handleSignOut = async () => {
      await logout();
      navigate('/auth', { replace: true });
    };

    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex items-center justify-center px-gutter-lg">
        <section className="w-full max-w-md bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
          <AlertCircle
            className="w-10 h-10 text-light-on-error-tint dark:text-on-crimson-tint"
            aria-hidden="true"
          />
          <h1 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
            {accountStatus === 'suspended' ? 'Account Suspended' : 'Access Restricted'}
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            {authError ||
              'Your account cannot access this portal because your profile is unavailable or suspended.'}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </section>
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPathForRole(role ?? 'candidate')} replace />;
  }

  return <>{children}</>;
}
