import { supabase } from '../lib/supabase';
import {
  ActivityBarPoint,
  ApplicantQueueStatus,
  EmployerApplicant,
  EmployerInternship,
  EmployerNotification,
  EmployerProfile,
  EmployerStats,
  ListingStatus,
  ShortlistedCandidate,
} from '../types';

export interface EmployerWorkspacePayload {
  profile: EmployerProfile;
  stats: EmployerStats;
  weeklyActivity: ActivityBarPoint[];
  internships: EmployerInternship[];
  applicants: EmployerApplicant[];
  shortlisted: ShortlistedCandidate[];
  notifications: EmployerNotification[];
}

type DbInternship = {
  id: string;
  title: string;
  branch: string;
  stipend_amount: number | null;
  stipend_currency: string;
  stipend_period: string;
  duration_months: number;
  work_mode: string;
  location: string;
  openings: number;
  eligible_graduation_years: number[];
  deadline: string;
  required_skills: string[];
  description: string;
  status: string;
  created_at: string;
};

type DbApplication = {
  id: string;
  candidate_id: string;
  internship_id: string;
  status: string;
  applied_at: string;
};

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your environment variables.');
  }
  return supabase;
}

function mapListingStatus(status: string): ListingStatus {
  if (status === 'active') return 'Active';
  if (status === 'closed') return 'Closed';
  return 'Draft';
}

function mapApplicantStatus(status: string): ApplicantQueueStatus {
  if (status === 'shortlisted') return 'Shortlisted';
  if (status === 'rejected') return 'Rejected';
  return 'New';
}

function mapDatabaseStatus(status: ApplicantQueueStatus): string {
  if (status === 'Shortlisted') return 'shortlisted';
  if (status === 'Rejected') return 'rejected';
  return 'new';
}

function formatStipend(
  amount: number | null,
  currency: string,
  period: string
): string {
  if (amount === null) return 'Unpaid';

  const symbol = currency === 'INR' ? '₹' : `${currency} `;
  const formatted = new Intl.NumberFormat('en-IN').format(amount);

  const suffix: Record<string, string> = {
    monthly: '/mo',
    weekly: '/wk',
    hourly: '/hr',
    one_time: ' one-time',
  };

  return `${symbol}${formatted}${suffix[period] ?? ''}`;
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}


function parseStipend(value: string): {
  amount: number | null;
  currency: string;
  period: string;
} {
  const normalized = value.trim().toLowerCase();

  const numericValue = normalized
    .replace(/,/g, '')
    .match(/\d+(?:\.\d+)?/)?.[0];

  const amount = numericValue ? Number(numericValue) : null;

  const period = normalized.includes('/wk') ||
    normalized.includes('weekly')
    ? 'weekly'
    : normalized.includes('/hr') ||
      normalized.includes('hourly')
      ? 'hourly'
      : normalized.includes('one-time')
        ? 'one_time'
        : 'monthly';

  return {
    amount: amount !== null && Number.isFinite(amount) && amount > 0
      ? amount
      : null,
    currency: normalized.includes('$') ? 'USD' : 'INR',
    period,
  };
}

function parseDuration(value: string): {
  months: number;
  workMode: string;
  location: string;
} {
  const normalized = value.trim().toLowerCase();

  const months = Number(
    normalized.match(/(\d+)\s*months?/i)?.[1] ?? 1
  );

  const workMode = normalized.includes('remote')
    ? 'Remote'
    : normalized.includes('on-site') ||
      normalized.includes('onsite')
      ? 'On-site'
      : 'Hybrid';

  const location = value.match(/\((.*?)\)/)?.[1]?.trim() ??
    (workMode === 'Remote' ? 'Remote' : 'Not specified');

  return {
    months: Number.isFinite(months) ? Math.max(1, months) : 1,
    workMode,
    location,
  };
}

function parseOpenings(value: string): {
  openings: number;
  years: number[];
} {
  const normalized = value.trim();

  const parsedOpenings = Number(
    normalized.match(/(\d+)\s*openings?/i)?.[1] ?? 1
  );

  const years = normalized.match(/\b20\d{2}\b/g)?.map(Number) ?? [];

  return {
    openings: Number.isFinite(parsedOpenings)
      ? Math.max(1, parsedOpenings)
      : 1,
    years: [...new Set(years)].sort((a, b) => a - b),
  };
}

function mapInternship(row: DbInternship): EmployerInternship {
  return {
    id: row.id,
    title: row.title,
    targetBranch: row.branch,
    stipend: formatStipend(
      row.stipend_amount,
      row.stipend_currency,
      row.stipend_period
    ),
    durationAndMode: `${row.duration_months} Months · ${row.work_mode} (${row.location})`,
    openingsAndGradYear: `${row.openings} Openings · ${row.eligible_graduation_years.join(' / ')}`,
    deadline: formatDate(row.deadline),
    requiredSkills: row.required_skills ?? [],
    description: row.description,
    status: mapListingStatus(row.status),
    applicantsCount: 0,
  };
}

export const employerService = {
  async getWorkspace(): Promise<EmployerWorkspacePayload> {
    const client = requireSupabase();

    const { data: authData, error: authError } = await client.auth.getUser();
    if (authError) throw authError;

    const user = authData.user;
    if (!user) throw new Error('Please sign in again.');

    const [
      { data: company, error: companyError },
      { data: dbProfile, error: profileError },
    ] = await Promise.all([
      client
        .from('employer_profiles')
        .select('*')
        .eq('profile_id', user.id)
        .single(),

      client
        .from('profiles')
        .select('full_name, email')
        .eq('id', user.id)
        .single(),
    ]);

    if (companyError) throw companyError;
    if (profileError) throw profileError;

    const { data: internshipRows, error: internshipError } = await client
      .from('internships')
      .select('*')
      .eq('employer_id', company.id)
      .order('created_at', { ascending: false });

    if (internshipError) throw internshipError;

    const dbInternships = (internshipRows ?? []) as DbInternship[];
    const internshipIds = dbInternships.map((item) => item.id);

    let dbApplications: DbApplication[] = [];
    let applicants: EmployerApplicant[] = [];

    if (internshipIds.length > 0) {
      const { data: applicationRows, error: applicationError } = await client
        .from('applications')
        .select('id, candidate_id, internship_id, status, applied_at')
        .in('internship_id', internshipIds)
        .order('applied_at', { ascending: false });

      if (applicationError) throw applicationError;

      dbApplications = (applicationRows ?? []) as DbApplication[];

      const candidateIds = [
        ...new Set(dbApplications.map((item) => item.candidate_id)),
      ];

      if (candidateIds.length > 0) {
        const [
          { data: profileRows, error: candidateProfileError },
          { data: detailRows, error: candidateDetailError },
        ] = await Promise.all([
          client
            .from('profiles')
            .select('id, full_name')
            .in('id', candidateIds),

          client
            .from('candidate_profiles')
            .select('profile_id, college, branch, graduation_year, skills')
            .in('profile_id', candidateIds),
        ]);

        if (candidateProfileError) throw candidateProfileError;
        if (candidateDetailError) throw candidateDetailError;

        const profileMap = new Map(
          (profileRows ?? []).map((item) => [item.id, item])
        );

        const detailMap = new Map(
          (detailRows ?? []).map((item) => [item.profile_id, item])
        );

        const internshipMap = new Map(
          dbInternships.map((item) => [item.id, item])
        );

        applicants = dbApplications.map((application) => {
          const candidate = profileMap.get(application.candidate_id);
          const details = detailMap.get(application.candidate_id);
          const internship = internshipMap.get(application.internship_id);

          return {
            id: application.id,
            candidateName: candidate?.full_name ?? 'Unnamed Candidate',
            college: details?.college ?? 'Not provided',
            branch: details?.branch ?? 'Not provided',
            graduationYear: details?.graduation_year ?? 'Not provided',
            appliedRole: internship?.title ?? 'Internship',
            verifiedCertsCount: 0,
            status: mapApplicantStatus(application.status),
            skills: details?.skills ?? [],
            projectSummary: 'No project summary provided.',
            appliedAt: new Date(application.applied_at).toLocaleDateString(
              'en-IN'
            ),
          };
        });
      }
    }

    const internships = dbInternships.map((item) => ({
      ...mapInternship(item),
      applicantsCount: dbApplications.filter(
        (application) => application.internship_id === item.id
      ).length,
    }));

    const shortlisted: ShortlistedCandidate[] = applicants
      .filter((item) => item.status === 'Shortlisted')
      .map((item) => ({
        id: item.id,
        candidateName: item.candidateName,
        roleTitle: item.appliedRole,
        shortlistedDate: item.appliedAt,
        interviewStage: 'Shortlisted',
        interviewScheduled: false,
      }));

    const stats: EmployerStats = {
      activeInternships: internships.filter(
        (item) => item.status === 'Active'
      ).length,
      totalApplicants: applicants.length,
      pendingReviews: applicants.filter(
        (item) => item.status === 'New'
      ).length,
      shortlisted: shortlisted.length,
      selected: 0,
    };

    const profile: EmployerProfile = {
      id: company.id,
      name: dbProfile.full_name ?? '',
      workEmail: dbProfile.email,
      companyName: company.company_name,
      website: company.website ?? '',
      industry: company.industry ?? '',
      companySize: company.company_size ?? '',
      location: company.location ?? '',
      description: company.description ?? '',
      verified: company.verification_status === 'approved',
    };

    return {
      profile,
      stats,
      weeklyActivity: [],
      internships,
      applicants,
      shortlisted,
      notifications: [],
    };
  },

  async publishInternship(
    payload: Omit<EmployerInternship, 'id' | 'applicantsCount' | 'status'>,
    status: ListingStatus
  ): Promise<EmployerInternship> {
    const client = requireSupabase();

    const { data: authData, error: authError } = await client.auth.getUser();
    if (authError) throw authError;
    if (!authData.user) throw new Error('Please sign in again.');

    const { data: company, error: companyError } = await client
      .from('employer_profiles')
      .select('id')
      .eq('profile_id', authData.user.id)
      .single();

    if (companyError) throw companyError;

    const stipend = parseStipend(payload.stipend);
    const duration = parseDuration(payload.durationAndMode);
    const openings = parseOpenings(payload.openingsAndGradYear);

    // The date input supplies YYYY-MM-DD. Keep that exact date instead of
    // converting it through a timezone-sensitive JavaScript Date.
    const deadline = payload.deadline.trim();

if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
  throw new Error('Please provide a valid application deadline.');
}

const parsedDeadline = new Date(`${deadline}T00:00:00`);

if (Number.isNaN(parsedDeadline.getTime())) {
  throw new Error('Please provide a valid application deadline.');
}

const today = new Date();
today.setHours(0, 0, 0, 0);

if (parsedDeadline < today) {
  throw new Error('Application deadline cannot be in the past.');
}

    const allowedBranches = ['Software', 'AI/ML', 'Embedded', 'Core'];
    if (!allowedBranches.includes(payload.targetBranch)) {
      throw new Error(
        `Invalid target branch: "${payload.targetBranch}". Select Software, AI/ML, Embedded, or Core.`
      );
    }

    if (!payload.title.trim()) {
      throw new Error('Internship role title is required.');
    }

    if (!duration.location.trim()) {
      throw new Error('Please provide the internship location.');
    }

    if (!payload.description.trim()) {
      throw new Error('Please provide an internship description.');
    }

    if (openings.years.length === 0) {
      throw new Error(
        'Enter at least one valid graduation year, for example: 2026, 2027.'
      );
    }

    const insertPayload = {
      employer_id: company.id,
      title: payload.title.trim(),
      branch: payload.targetBranch,
      stipend_amount: stipend.amount,
      stipend_currency: stipend.currency,
      stipend_period: stipend.period,
      duration_months: duration.months,
      work_mode: duration.workMode,
      location: duration.location,
      openings: openings.openings,
      eligible_graduation_years: openings.years,
      deadline,
      required_skills: payload.requiredSkills ?? [],
      description: payload.description.trim(),
      status: status === 'Active' ? 'active' : 'draft',
    };

    const { data, error } = await client
      .from('internships')
      .insert(insertPayload)
      .select('*')
      .single();

    if (error) {
      console.error('CAREERSYNC: internship insert failed', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        submittedFields: {
          branch: insertPayload.branch,
          stipend_currency: insertPayload.stipend_currency,
          stipend_period: insertPayload.stipend_period,
          duration_months: insertPayload.duration_months,
          work_mode: insertPayload.work_mode,
          location: insertPayload.location,
          openings: insertPayload.openings,
          eligible_graduation_years: insertPayload.eligible_graduation_years,
          deadline: insertPayload.deadline,
          status: insertPayload.status,
        },
      });

      const errorParts = [
        error.message,
        error.details,
        error.hint,
        error.code ? `Database code: ${error.code}` : null,
      ].filter(Boolean);

      throw new Error(
        errorParts.join(' | ') || 'Supabase rejected the internship listing.'
      );
    }

    if (!data) {
      throw new Error(
        'Supabase accepted the request but returned no internship record.'
      );
    }

    return mapInternship(data as DbInternship);
  },

  async updateApplicantDecision(
    applicantId: string,
    decision: ApplicantQueueStatus
  ): Promise<{ id: string; status: ApplicantQueueStatus }> {
    const client = requireSupabase();

    const { data, error } = await client
      .from('applications')
      .update({ status: mapDatabaseStatus(decision) })
      .eq('id', applicantId)
      .select('id, status')
      .single();

    if (error) throw error;

    return {
      id: data.id,
      status: mapApplicantStatus(data.status),
    };
  },

  async saveCompanyProfile(
    profile: EmployerProfile
  ): Promise<EmployerProfile> {
    const client = requireSupabase();

    const { data: authData, error: authError } = await client.auth.getUser();
    if (authError) throw authError;
    if (!authData.user) throw new Error('Please sign in again.');

    const { data, error } = await client
      .from('employer_profiles')
      .update({
        company_name: profile.companyName.trim(),
        website: profile.website.trim() || null,
        industry: profile.industry.trim() || null,
        company_size: profile.companySize.trim() || null,
        location: profile.location.trim() || null,
        description: profile.description.trim() || null,
      })
      .eq('profile_id', authData.user.id)
      .select('*')
      .single();

    if (error) throw error;

    return {
      ...profile,
      id: data.id,
      companyName: data.company_name,
      website: data.website ?? '',
      industry: data.industry ?? '',
      companySize: data.company_size ?? '',
      location: data.location ?? '',
      description: data.description ?? '',
      verified: data.verification_status === 'approved',
    };
  },

  async closeInternship(internshipId: string): Promise<void> {
    const client = requireSupabase();

    const { error } = await client
      .from('internships')
      .update({ status: 'closed' })
      .eq('id', internshipId);

    if (error) throw error;
  },

  async deleteDraft(internshipId: string): Promise<void> {
    const client = requireSupabase();

    const { error } = await client
      .from('internships')
      .delete()
      .eq('id', internshipId)
      .eq('status', 'draft');

    if (error) throw error;
  },
};
