import { EmailOtpType, Session, User } from '@supabase/supabase-js';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabase';
import {
  AuthCandidateSignupPayload,
  AuthEmployerSignupPayload,
  AuthOutcome,
  DbCandidateProfile,
  DbEmployerProfile,
  DbProfile,
  ServiceResult,
  UserRole,
} from '../types';

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'employer':
      return '/employer/dashboard';
    case 'candidate':
    default:
      return '/candidate/dashboard';
  }
}

export function mapAuthError(err: unknown): string {
  if (!isSupabaseConfigured && supabaseConfigError) {
    return supabaseConfigError;
  }

  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message: unknown }).message)
        : String(err ?? 'An unexpected authentication error occurred.');

  const msg = rawMessage.toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Invalid email or password.';
  }
  if (msg.includes('email not confirmed') || msg.includes('email_not_confirmed')) {
    return 'Please confirm your email address before signing in.';
  }
  if (
    msg.includes('user already registered') ||
    msg.includes('already registered') ||
    msg.includes('user_already_exists')
  ) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (msg.includes('password should be at least') || msg.includes('weak_password')) {
    return 'Password is too weak. Please use at least 8 characters.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('over_email_send_rate_limit')) {
    return 'Too many authentication attempts. Please wait a moment and try again.';
  }
  if (msg.includes('expired') || msg.includes('otp_expired') || msg.includes('token has expired')) {
    return 'Your verification code or link has expired. Please request a new one.';
  }
  if (msg.includes('token') && msg.includes('invalid')) {
    return 'The verification code or link is invalid.';
  }
  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('fetch')) {
    return 'Network error while reaching authentication service. Check your connection and try again.';
  }
  if (msg.includes('row-level security') || msg.includes('permission denied')) {
    return 'Access denied by database security policy.';
  }
  if (msg.includes('same password') || msg.includes('different from the old password')) {
    return 'New password must be different from your current password.';
  }

  return rawMessage || 'Authentication request failed.';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidRole(role: unknown): role is UserRole {
  return role === 'candidate' || role === 'employer' || role === 'admin';
}

function getRedirectUrl(path: string): string {
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}

async function syncCandidateDetailRecord(
  userId: string,
  payload: AuthCandidateSignupPayload
): Promise<void> {
  const client = getSupabaseClient();
  const record: Partial<DbCandidateProfile> & { profile_id: string } = {
    profile_id: userId,
    college: payload.college.trim() || null,
    branch: payload.branch.trim() || null,
    graduation_year: payload.graduationYear.trim() || null,
    linkedin_url: payload.linkedinUrl?.trim() || null,
    github_url: payload.githubUrl?.trim() || null,
    skills: payload.skills.length > 0 ? payload.skills : [],
  };

  // Provisional sync: succeeds when candidate_profiles RLS allows authenticated self-upsert.
  await client.from('candidate_profiles').upsert(record, { onConflict: 'profile_id' });
}

async function syncEmployerDetailRecord(
  userId: string,
  payload: AuthEmployerSignupPayload
): Promise<void> {
  const client = getSupabaseClient();
  // Never set verification_status from client beyond initial pending; DB triggers/RLS enforce 'pending'.
  const record: Partial<DbEmployerProfile> & { profile_id: string; company_name: string } = {
    profile_id: userId,
    company_name: payload.companyName.trim(),
    website: payload.website.trim() || null,
    industry: payload.industry.trim() || null,
    company_size: payload.companySize.trim() || null,
    description: payload.description.trim() || null,
  };

  await client.from('employer_profiles').upsert(record, { onConflict: 'profile_id' });
}

export const authService = {
  async getSession(): Promise<ServiceResult<Session | null>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }
      return { ok: true, data: data.session };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async getCurrentUser(): Promise<ServiceResult<User | null>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }
      return { ok: true, data: data.user };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async getAuthoritativeProfile(userId: string): Promise<ServiceResult<DbProfile | null>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role, account_status, created_at, updated_at')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data) {
        return { ok: true, data: null };
      }

      if (!isValidRole(data.role)) {
        return { ok: false, error: 'Profile contains an unrecognized role.' };
      }

      const accountStatus = data.account_status === 'suspended' ? 'suspended' : 'active';

      return {
        ok: true,
        data: {
          id: String(data.id),
          email: String(data.email ?? ''),
          full_name: data.full_name ? String(data.full_name) : null,
          role: data.role,
          account_status: accountStatus,
          created_at: String(data.created_at ?? ''),
          updated_at: String(data.updated_at ?? ''),
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async signupCandidate(payload: AuthCandidateSignupPayload): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const email = payload.email.trim();
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid student email address.' };
    }
    if (!payload.password || payload.password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }
    if (!payload.fullName.trim()) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!payload.college.trim()) {
      return { ok: false, error: 'Please enter your college or university.' };
    }
    if (!payload.acceptedTerms) {
      return { ok: false, error: 'Please accept the CareerSync Terms & Privacy Policy.' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: payload.password,
        options: {
          emailRedirectTo: getRedirectUrl('/auth/callback'),
          // Onboarding context only. Authoritative role & status must be assigned by DB trigger.
          data: {
            full_name: payload.fullName.trim(),
            requested_role: 'candidate',
            college: payload.college.trim(),
            branch: payload.branch.trim(),
            graduation_year: payload.graduationYear.trim(),
            linkedin_url: payload.linkedinUrl?.trim() || null,
            github_url: payload.githubUrl?.trim() || null,
            skills: payload.skills,
          },
        },
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data.user) {
        return { ok: false, error: 'Registration did not return a valid user account.' };
      }

      // Supabase returns empty identities if the email already exists (when email enumeration protection is on)
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please sign in or reset your password.',
        };
      }

      if (!data.session) {
        return {
          ok: true,
          data: {
            status: 'confirmation_required',
            email,
            message:
              'Account created! Check your inbox for your confirmation link or 6-digit verification code before entering the portal.',
          },
        };
      }

      // Session established immediately (email confirmations disabled in Supabase project)
      const profileRes = await this.getAuthoritativeProfile(data.user.id);
      if (!profileRes.ok) {
        return { ok: false, error: profileRes.error };
      }
      if (!profileRes.data) {
        return {
          ok: false,
          error:
            'Your authentication account was created, but no profile record was found in the profiles table. Ensure your database signup trigger is configured.',
        };
      }
      if (profileRes.data.account_status === 'suspended') {
        await supabase.auth.signOut();
        return { ok: false, error: 'This account is suspended and cannot access CareerSync.' };
      }

      await syncCandidateDetailRecord(data.user.id, payload).catch(() => undefined);

      return {
        ok: true,
        data: {
          status: 'authenticated',
          email,
          profile: profileRes.data,
          redirectTo: getDashboardPathForRole(profileRes.data.role),
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async signupEmployer(payload: AuthEmployerSignupPayload): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const email = payload.workEmail.trim();
    if (!payload.fullName.trim()) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid official work email.' };
    }
    if (!payload.password || payload.password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }
    if (!payload.companyName.trim()) {
      return { ok: false, error: 'Please enter your company name.' };
    }
    if (!payload.acceptedTerms) {
      return { ok: false, error: 'Please agree to Employer Verification Terms.' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: payload.password,
        options: {
          emailRedirectTo: getRedirectUrl('/auth/callback'),
          data: {
            full_name: payload.fullName.trim(),
            requested_role: 'employer',
            company_name: payload.companyName.trim(),
            website: payload.website.trim() || null,
            industry: payload.industry.trim() || null,
            company_size: payload.companySize.trim() || null,
            description: payload.description.trim() || null,
          },
        },
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data.user) {
        return { ok: false, error: 'Employer registration did not return a valid user account.' };
      }

      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          ok: false,
          error: 'An account with this work email already exists. Please sign in instead.',
        };
      }

      if (!data.session) {
        return {
          ok: true,
          data: {
            status: 'confirmation_required',
            email,
            message:
              'Employer account created! Please confirm your work email via the link sent to your inbox before signing in.',
          },
        };
      }

      const profileRes = await this.getAuthoritativeProfile(data.user.id);
      if (!profileRes.ok) {
        return { ok: false, error: profileRes.error };
      }
      if (!profileRes.data) {
        return {
          ok: false,
          error:
            'Your authentication account was created, but no profile record was found in the profiles table. Ensure your database signup trigger is configured.',
        };
      }
      if (profileRes.data.account_status === 'suspended') {
        await supabase.auth.signOut();
        return { ok: false, error: 'This employer account is suspended.' };
      }

      await syncEmployerDetailRecord(data.user.id, payload).catch(() => undefined);

      return {
        ok: true,
        data: {
          status: 'authenticated',
          email,
          profile: profileRes.data,
          redirectTo: getDashboardPathForRole(profileRes.data.role),
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async loginWithPassword(
    emailInput: string,
    password: string
  ): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const email = emailInput.trim();
    if (!isValidEmail(email) || !password) {
      return { ok: false, error: 'Please provide both a valid email address and password.' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data.user || !data.session) {
        return { ok: false, error: 'Unable to establish an authenticated session.' };
      }

      const profileRes = await this.getAuthoritativeProfile(data.user.id);
      if (!profileRes.ok) {
        return { ok: false, error: profileRes.error };
      }

      if (!profileRes.data) {
        return {
          ok: false,
          error:
            'Account authenticated, but no user profile exists in the profiles table. Please contact support.',
        };
      }

      if (profileRes.data.account_status === 'suspended') {
        await supabase.auth.signOut();
        return {
          ok: false,
          error: 'Your account has been suspended. Please contact CareerSync support.',
        };
      }

      return {
        ok: true,
        data: {
          status: 'authenticated',
          email,
          profile: profileRes.data,
          redirectTo: getDashboardPathForRole(profileRes.data.role),
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async verifyEmailOtp(
    emailInput: string,
    tokenInput: string,
    type: EmailOtpType = 'signup'
  ): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const email = emailInput.trim();
    const token = tokenInput.trim();

    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter the email address associated with this code.' };
    }
    if (!/^\d{6}$/.test(token)) {
      return { ok: false, error: 'Please enter the complete 6-digit verification code.' };
    }

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type,
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      if (!data.user) {
        return { ok: false, error: 'Verification succeeded, but no user session was returned.' };
      }

      const profileRes = await this.getAuthoritativeProfile(data.user.id);
      if (!profileRes.ok) {
        return { ok: false, error: profileRes.error };
      }
      if (!profileRes.data) {
        return {
          ok: false,
          error: 'Email confirmed, but no profile record was found in the profiles table.',
        };
      }
      if (profileRes.data.account_status === 'suspended') {
        await supabase.auth.signOut();
        return { ok: false, error: 'Your account is currently suspended.' };
      }

      return {
        ok: true,
        data: {
          status: 'authenticated',
          email,
          profile: profileRes.data,
          redirectTo: getDashboardPathForRole(profileRes.data.role),
          message: 'Email verified successfully.',
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async resendConfirmationEmail(emailInput: string): Promise<ServiceResult<{ message: string }>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const email = emailInput.trim();
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: getRedirectUrl('/auth/callback'),
        },
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      return {
        ok: true,
        data: {
          message: `Verification email resent to ${email}.`,
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async requestPasswordReset(emailInput: string): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const email = emailInput.trim();
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid registered email.' };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: getRedirectUrl('/auth/reset-password'),
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      return {
        ok: true,
        data: {
          status: 'recovery_sent',
          email,
          message: `If an account exists for ${email}, a password reset link has been sent.`,
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async updatePassword(newPassword: string): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    if (!newPassword || newPassword.length < 8) {
      return { ok: false, error: 'New password must be at least 8 characters long.' };
    }

    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }

      let redirectTo = '/auth';
      if (data.user) {
        const profileRes = await this.getAuthoritativeProfile(data.user.id);
        if (profileRes.ok && profileRes.data && profileRes.data.account_status !== 'suspended') {
          redirectTo = getDashboardPathForRole(profileRes.data.role);
        }
      }

      return {
        ok: true,
        data: {
          status: 'password_updated',
          redirectTo,
          message: 'Your password has been updated.',
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async processAuthCallback(
    searchParams: URLSearchParams,
    hashString: string
  ): Promise<ServiceResult<{ type: string | null; redirectTo: string }>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    const hashParams = new URLSearchParams(hashString.startsWith('#') ? hashString.slice(1) : hashString);
    const errorDesc =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (errorDesc) {
      return { ok: false, error: mapAuthError(new Error(errorDesc)) };
    }

    const code = searchParams.get('code');
    const tokenHash = searchParams.get('token_hash');
    const typeParam = (searchParams.get('type') || hashParams.get('type')) as EmailOtpType | null;

    try {
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          return { ok: false, error: mapAuthError(error) };
        }
      } else if (tokenHash && typeParam) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: typeParam,
        });
        if (error) {
          return { ok: false, error: mapAuthError(error) };
        }
      }

      if (typeParam === 'recovery') {
        return {
          ok: true,
          data: {
            type: 'recovery',
            redirectTo: '/auth/reset-password',
          },
        };
      }

      const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
      if (sessionErr) {
        return { ok: false, error: mapAuthError(sessionErr) };
      }

      const sessionUser = sessionData.session?.user;
      if (!sessionUser) {
        return {
          ok: false,
          error: 'No active session was established from this verification link. Please sign in.',
        };
      }

      const profileRes = await this.getAuthoritativeProfile(sessionUser.id);
      if (!profileRes.ok) {
        return { ok: false, error: profileRes.error };
      }
      if (!profileRes.data) {
        return {
          ok: false,
          error: 'Email confirmed, but no profile record was found in the profiles table.',
        };
      }
      if (profileRes.data.account_status === 'suspended') {
        await supabase.auth.signOut();
        return { ok: false, error: 'Your account has been suspended.' };
      }

      return {
        ok: true,
        data: {
          type: typeParam,
          redirectTo: getDashboardPathForRole(profileRes.data.role),
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },

  async logout(): Promise<ServiceResult<AuthOutcome>> {
    if (!supabase) {
      return { ok: false, error: supabaseConfigError || 'Supabase is not configured.' };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { ok: false, error: mapAuthError(error) };
      }
      return {
        ok: true,
        data: {
          status: 'signed_out',
          redirectTo: '/auth',
          message: 'Signed out successfully.',
        },
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  },
};
