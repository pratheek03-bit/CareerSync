
import {
  adminPlatformActivity,
  initialAdminAnalytics,
  initialAdminEmployers,
  initialAdminStats,
  initialAuditLogs,
  initialCertificateDisputes,
  initialModerationReports,
} from '../data/mockData';

import {
  ActivityBarPoint,
  AdminAnalytics,
  AdminCandidateRecord,
  AdminEmployerRecord,
  AdminStats,
  AuditLogEntry,
  CertificateDispute,
  ModerationReport,
  VerificationRequest,
  VerificationStatus,
} from '../types';

import { apiRequest } from './apiClient';
import { getSupabaseClient } from '../lib/supabase';

export interface AdminWorkspacePayload {
  stats: AdminStats;
  platformActivity: ActivityBarPoint[];
  candidates: AdminCandidateRecord[];
  employers: AdminEmployerRecord[];
  verificationRequests: VerificationRequest[];
  moderationReports: ModerationReport[];
  certificateDisputes: CertificateDispute[];
  analytics: AdminAnalytics;
  auditLogs: AuditLogEntry[];
}

// ============================================================
// DATABASE TYPES
// ============================================================

type DbEmployerVerification = {
  id: string;
  profile_id: string;
  company_name: string;
  website: string | null;
  industry: string | null;
  company_size: string | null;
  description: string | null;
  verification_status: 'pending' | 'approved' | 'rejected' | 'info_requested';
  created_at: string;
};

type DbCandidateProfile = {
  id: string;
  full_name: string | null;
  account_status: 'active' | 'suspended';
};

type DbCandidateDetails = {
  profile_id: string;
  college: string | null;
  graduation_year: string | null;
};

// ============================================================
// CANDIDATE MANAGEMENT
// ============================================================

function toAdminCandidateStatus(
  status: DbCandidateProfile['account_status']
): 'Active' | 'Suspended' {
  return status === 'suspended' ? 'Suspended' : 'Active';
}

async function getAdminCandidates(): Promise<AdminCandidateRecord[]> {
  const supabase = getSupabaseClient();

  const { data: profileRows, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, account_status')
    .eq('role', 'candidate')
    .order('created_at', { ascending: false });

  if (profileError) {
    throw new Error(`Unable to load candidates: ${profileError.message}`);
  }

  const profiles = (profileRows ?? []) as DbCandidateProfile[];

  if (profiles.length === 0) {
    return [];
  }

  const profileIds = profiles.map((profile) => profile.id);

  const { data: detailRows, error: detailError } = await supabase
    .from('candidate_profiles')
    .select('profile_id, college, graduation_year')
    .in('profile_id', profileIds);

  if (detailError) {
    throw new Error(`Unable to load candidate details: ${detailError.message}`);
  }

  const detailsByProfileId = new Map(
    ((detailRows ?? []) as DbCandidateDetails[]).map((detail) => [
      detail.profile_id,
      detail,
    ])
  );

  return profiles.map((profile) => {
    const details = detailsByProfileId.get(profile.id);

    return {
      id: profile.id,
      fullName: profile.full_name || 'Unnamed Candidate',
      college: details?.college || 'Not provided',
      graduationYear: details?.graduation_year || 'Not provided',
      status: toAdminCandidateStatus(profile.account_status),
      reportsCount: 0,
    };
  });
}

// ============================================================
// EMPLOYER VERIFICATION
// ============================================================

function toUiVerificationStatus(
  status: DbEmployerVerification['verification_status']
): VerificationStatus {
  switch (status) {
    case 'approved':
      return 'Approved';
    case 'rejected':
      return 'Rejected';
    case 'info_requested':
      return 'Additional Info Requested';
    default:
      return 'Pending Review';
  }
}

function toDbVerificationStatus(
  status: VerificationStatus
): DbEmployerVerification['verification_status'] {
  switch (status) {
    case 'Approved':
      return 'approved';
    case 'Rejected':
      return 'rejected';
    case 'Additional Info Requested':
      return 'info_requested';
    default:
      return 'pending';
  }
}

async function getEmployerVerificationRequests(): Promise<VerificationRequest[]> {
  const supabase = getSupabaseClient();

  const { data: employerRows, error: employerError } = await supabase
    .from('employer_profiles')
    .select(
      'id, profile_id, company_name, website, industry, company_size, description, verification_status, created_at'
    )
    .order('created_at', { ascending: false });

  if (employerError) {
    throw new Error(
      `Unable to load employer verification queue: ${employerError.message}`
    );
  }

  const employers = (employerRows ?? []) as DbEmployerVerification[];

  if (employers.length === 0) {
    return [];
  }

  const profileIds = employers.map((employer) => employer.profile_id);

  const { data: profileRows, error: profileError } = await supabase
    .from('profiles')
    .select('id, email')
    .in('id', profileIds);

  if (profileError) {
    throw new Error(
      `Unable to load employer contact details: ${profileError.message}`
    );
  }

  const emailByProfileId = new Map(
    (profileRows ?? []).map((profile) => [profile.id, profile.email])
  );

  return employers.map((employer) => {
    const details = [
      employer.industry,
      employer.company_size
        ? `Company size: ${employer.company_size}`
        : null,
      employer.description,
    ].filter(Boolean);

    return {
      id: employer.id,
      companyName: employer.company_name,
      email: emailByProfileId.get(employer.profile_id) ?? 'Email unavailable',
      website: employer.website || 'Not provided',
      submittedDate: new Date(employer.created_at).toLocaleDateString(),
      documents:
        details.join(' · ') || 'No additional company details provided',
      status: toUiVerificationStatus(employer.verification_status),
    };
  });
}

// ============================================================
// ADMIN SERVICE
// ============================================================

export const adminService = {
  // ----------------------------------------------------------
  // LOAD ADMIN WORKSPACE
  // ----------------------------------------------------------

  async getWorkspace(): Promise<AdminWorkspacePayload> {
    return apiRequest('/admin/workspace', undefined, async () => {
      const verificationRequests = await getEmployerVerificationRequests();
      const candidates = await getAdminCandidates();

      const supabase = getSupabaseClient();

      const { count: totalEmployers, error: totalError } = await supabase
        .from('employer_profiles')
        .select('id', { count: 'exact', head: true });

      if (totalError) {
        throw new Error(
          `Unable to load employer statistics: ${totalError.message}`
        );
      }

      const { count: verifiedEmployers, error: verifiedError } =
        await supabase
          .from('employer_profiles')
          .select('id', { count: 'exact', head: true })
          .eq('verification_status', 'approved');

      if (verifiedError) {
        throw new Error(
          `Unable to load verified employer count: ${verifiedError.message}`
        );
      }

      const { count: pendingVerifications, error: pendingError } =
        await supabase
          .from('employer_profiles')
          .select('id', { count: 'exact', head: true })
          .eq('verification_status', 'pending');

      if (pendingError) {
        throw new Error(
          `Unable to load pending verification count: ${pendingError.message}`
        );
      }

      return {
        stats: {
          ...initialAdminStats,
          registeredCandidates: candidates.length,
          totalEmployers: totalEmployers ?? 0,
          verifiedEmployers: verifiedEmployers ?? 0,
          pendingVerifications: pendingVerifications ?? 0,
        },

        platformActivity: [...adminPlatformActivity],

        candidates,

        employers: [...initialAdminEmployers],

        verificationRequests,

        moderationReports: [...initialModerationReports],

        certificateDisputes: [...initialCertificateDisputes],

        analytics: { ...initialAdminAnalytics },

        auditLogs: [...initialAuditLogs],
      };
    });
  },

  // ----------------------------------------------------------
  // UPDATE CANDIDATE STATUS
  // ----------------------------------------------------------

  async updateCandidateStatus(
    candidateId: string,
    status: 'Active' | 'Suspended'
  ): Promise<void> {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('profiles')
      .update({
        account_status: status === 'Suspended' ? 'suspended' : 'active',
      })
      .eq('id', candidateId)
      .eq('role', 'candidate')
      .select('id')
      .maybeSingle();

    if (error) {
      throw new Error(
        `Unable to update candidate status: ${error.message}`
      );
    }

    if (!data) {
      throw new Error(
        'Candidate was not found or you do not have permission to update this account.'
      );
    }
  },

  // ----------------------------------------------------------
  // UPDATE EMPLOYER VERIFICATION
  // ----------------------------------------------------------

  async updateEmployerVerification(
    employerProfileId: string,
    status: VerificationStatus
  ): Promise<VerificationRequest> {
    const supabase = getSupabaseClient();
    const dbStatus = toDbVerificationStatus(status);

    const { data, error } = await supabase
      .from('employer_profiles')
      .update({ verification_status: dbStatus })
      .eq('id', employerProfileId)
      .select(
        'id, profile_id, company_name, website, industry, company_size, description, verification_status, created_at'
      )
      .single();

    if (error) {
      throw new Error(
        `Unable to update employer verification: ${error.message}`
      );
    }

    const employer = data as DbEmployerVerification;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', employer.profile_id)
      .single();

    if (profileError) {
      throw new Error(
        `Verification updated, but contact details could not be loaded: ${profileError.message}`
      );
    }

    const details = [
      employer.industry,
      employer.company_size
        ? `Company size: ${employer.company_size}`
        : null,
      employer.description,
    ].filter(Boolean);

    return {
      id: employer.id,
      companyName: employer.company_name,
      email: profile.email ?? 'Email unavailable',
      website: employer.website || 'Not provided',
      submittedDate: new Date(employer.created_at).toLocaleDateString(),
      documents:
        details.join(' · ') || 'No additional company details provided',
      status: toUiVerificationStatus(employer.verification_status),
    };
  },

  // ----------------------------------------------------------
  // AUDIT LOGS (CURRENTLY MOCK)
  // ----------------------------------------------------------

  async recordAuditLog(
    action: string,
    target: string
  ): Promise<AuditLogEntry> {
    return apiRequest(
      '/admin/audit-logs',
      {
        method: 'POST',
        body: JSON.stringify({ action, target }),
      },
      () => ({
        id: `log-${Date.now()}`,
        action,
        adminEmail: 'admin.kiran@careersync.io',
        target,
        timestamp: new Date().toLocaleString(),
        outcome: 'Success',
      })
    );
  },
};
