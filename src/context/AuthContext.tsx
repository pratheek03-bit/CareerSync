import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Session, User } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabase';
import { authService } from '../services/authService';
import {
  AccountStatus,
  AuthCandidateSignupPayload,
  AuthEmployerSignupPayload,
  AuthOutcome,
  DbProfile,
  ServiceResult,
  UserRole,
} from '../types';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: DbProfile | null;
  role: UserRole | null;
  accountStatus: AccountStatus | null;
  authLoading: boolean;
  profileLoading: boolean;
  authError: string | null;
  configError: string | null;
  isConfigured: boolean;
  isRecoveryMode: boolean;
  clearAuthError: () => void;
  clearRecoveryMode: () => void;
  refreshProfile: () => Promise<void>;
  login: (email: string, password: string) => Promise<ServiceResult<AuthOutcome>>;
  signupCandidate: (payload: AuthCandidateSignupPayload) => Promise<ServiceResult<AuthOutcome>>;
  signupEmployer: (payload: AuthEmployerSignupPayload) => Promise<ServiceResult<AuthOutcome>>;
  verifyEmailOtp: (email: string, token: string) => Promise<ServiceResult<AuthOutcome>>;
  resendConfirmation: (email: string) => Promise<ServiceResult<{ message: string }>>;
  requestPasswordReset: (email: string) => Promise<ServiceResult<AuthOutcome>>;
  updatePassword: (newPassword: string) => Promise<ServiceResult<AuthOutcome>>;
  logout: () => Promise<ServiceResult<AuthOutcome>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<DbProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(false);
  const [profileReloadToken, setProfileReloadToken] = useState<number>(0);

  const activeUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    const initializeSession = async () => {
      try {
        const { data, error } = await client.auth.getSession();
        if (!isMounted) return;

        if (error) {
          setSession(null);
          setUser(null);
          activeUserIdRef.current = null;
          setAuthError(error.message);
          setProfileLoading(false);
          setAuthLoading(false);
          return;
        }

        const initialSession = data.session ?? null;
        const initialUser = initialSession?.user ?? null;
        activeUserIdRef.current = initialUser?.id ?? null;

        setSession(initialSession);
        setUser(initialUser);
        if (initialUser) {
          setProfileLoading(true);
        } else {
          setProfile(null);
          setProfileLoading(false);
        }
      } catch (err) {
        if (!isMounted) return;
        setAuthError(err instanceof Error ? err.message : 'Unable to restore session.');
        setProfileLoading(false);
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    };

    void initializeSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;

      const nextUser = nextSession?.user ?? null;
      const previousUserId = activeUserIdRef.current;
      activeUserIdRef.current = nextUser?.id ?? null;

      setSession(nextSession);
      setUser(nextUser);

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }

      if (event === 'SIGNED_OUT' || !nextUser) {
        setProfile(null);
        setProfileLoading(false);
        setAuthError(null);
        if (event === 'SIGNED_OUT') {
          setIsRecoveryMode(false);
        }
      } else if (nextUser.id !== previousUserId || event === 'USER_UPDATED') {
        setProfileLoading(true);
      }

      setAuthLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch authoritative profile asynchronously outside the auth state callback to prevent deadlocks
  useEffect(() => {
    const userId = user?.id;
    if (!userId || !supabase) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    let cancelled = false;
    setProfileLoading(true);

    const loadProfile = async () => {
      const res = await authService.getAuthoritativeProfile(userId);
      if (cancelled) return;

      if (!res.ok) {
        setProfile(null);
        setAuthError(res.error || 'Failed to load user profile.');
        setProfileLoading(false);
        return;
      }

      if (!res.data) {
        setProfile(null);
        setAuthError(
          'No profile record exists for this authenticated account. Access is blocked until provisioning completes.'
        );
        setProfileLoading(false);
        return;
      }

      setProfile(res.data);

      if (res.data.account_status === 'suspended') {
        setAuthError('Your account has been suspended. Please contact CareerSync support.');
      } else {
        setAuthError(null);
      }

      setProfileLoading(false);
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [user?.id, profileReloadToken]);

  const refreshProfile = useCallback(async () => {
    if (!user?.id) return;
    setProfileReloadToken((prev) => prev + 1);
  }, [user?.id]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const clearRecoveryMode = useCallback(() => {
    setIsRecoveryMode(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    const res = await authService.loginWithPassword(email, password);
    if (!res.ok) {
      setAuthError(res.error || 'Unable to sign in.');
      return res;
    }
    if (res.data?.profile) {
      setProfile(res.data.profile);
    }
    return res;
  }, []);

  const signupCandidate = useCallback(async (payload: AuthCandidateSignupPayload) => {
    setAuthError(null);
    const res = await authService.signupCandidate(payload);
    if (!res.ok) {
      setAuthError(res.error || 'Unable to create candidate account.');
      return res;
    }
    if (res.data?.profile) {
      setProfile(res.data.profile);
    }
    return res;
  }, []);

  const signupEmployer = useCallback(async (payload: AuthEmployerSignupPayload) => {
    setAuthError(null);
    const res = await authService.signupEmployer(payload);
    if (!res.ok) {
      setAuthError(res.error || 'Unable to create employer account.');
      return res;
    }
    if (res.data?.profile) {
      setProfile(res.data.profile);
    }
    return res;
  }, []);

  const verifyEmailOtp = useCallback(async (email: string, token: string) => {
    setAuthError(null);
    const res = await authService.verifyEmailOtp(email, token, 'signup');
    if (!res.ok) {
      setAuthError(res.error || 'Unable to verify email code.');
      return res;
    }
    if (res.data?.profile) {
      setProfile(res.data.profile);
    }
    return res;
  }, []);

  const resendConfirmation = useCallback(async (email: string) => {
    setAuthError(null);
    const res = await authService.resendConfirmationEmail(email);
    if (!res.ok) {
      setAuthError(res.error || 'Unable to resend verification email.');
    }
    return res;
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    const res = await authService.requestPasswordReset(email);
    if (!res.ok) {
      setAuthError(res.error || 'Unable to send reset link.');
    }
    return res;
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    setAuthError(null);
    const res = await authService.updatePassword(newPassword);
    if (!res.ok) {
      setAuthError(res.error || 'Unable to update password.');
      return res;
    }
    setIsRecoveryMode(false);
    return res;
  }, []);

  const logout = useCallback(async () => {
    const res = await authService.logout();
    if (res.ok) {
      setSession(null);
      setUser(null);
      setProfile(null);
      setAuthError(null);
      setIsRecoveryMode(false);
      activeUserIdRef.current = null;
    } else {
      setAuthError(res.error || 'Unable to sign out.');
    }
    return res;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      role: profile?.role ?? null,
      accountStatus: profile?.account_status ?? null,
      authLoading,
      profileLoading,
      authError,
      configError: supabaseConfigError,
      isConfigured: isSupabaseConfigured,
      isRecoveryMode,
      clearAuthError,
      clearRecoveryMode,
      refreshProfile,
      login,
      signupCandidate,
      signupEmployer,
      verifyEmailOtp,
      resendConfirmation,
      requestPasswordReset,
      updatePassword,
      logout,
    }),
    [
      session,
      user,
      profile,
      authLoading,
      profileLoading,
      authError,
      isRecoveryMode,
      clearAuthError,
      clearRecoveryMode,
      refreshProfile,
      login,
      signupCandidate,
      signupEmployer,
      verifyEmailOtp,
      resendConfirmation,
      requestPasswordReset,
      updatePassword,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
