import { courseService } from './courseService';
import {
  initialCandidateApplications,
  initialCandidateProfile,
  initialCourses,
  initialInternships,
  initialResumeData,
} from '../data/mockData';

import {
  ActivityBarPoint,
  ActivityFeedItem,
  ApplicationStatus,
  CandidateApplication,
  CandidateProfile,
  CandidateStats,
  Certificate,
  Course,
  Internship,
  ResumeData,
  RoadmapPhase,
} from '../types';

import { apiRequest } from './apiClient';
import { getSupabaseClient } from '../lib/supabase';

export interface CandidateWorkspacePayload {
  profile: CandidateProfile;
  stats: CandidateStats;
  weeklyActivity: ActivityBarPoint[];
  activityFeed: ActivityFeedItem[];
  courses: Course[];
  roadmapPhases: RoadmapPhase[];
  internships: Internship[];
  applications: CandidateApplication[];
  certificates: Certificate[];
  resume: ResumeData;
}

type DbInternship = {
  id: string;
  title: string;
  company_name: string;
  branch: 'Software' | 'AI/ML' | 'Embedded' | 'Core';
  stipend_amount: number | null;
  stipend_currency: string;
  stipend_period: string;
  duration_months: number;
  work_mode: 'Remote' | 'Hybrid' | 'On-site';
  location: string;
  deadline: string;
  required_skills: string[];
  description: string;
  created_at: string;
};

type DbApplication = {
  id: string;
  internship_id: string;
  status: string;
  applied_at: string;
  updated_at: string;
  internships:
    | {
        title: string;
        company_name: string;
      }
    | {
        title: string;
        company_name: string;
      }[]
    | null;
};

type DbCandidateCourse = {
  id: string;
  status: string;
  progress_percent: number;
  enrolled_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  courses:
    | { title: string }
    | { title: string }[]
    | null;
};

type ActivityEvent = {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone: ActivityFeedItem['badgeTone'];
  timestamp: string;
};

function calculateProfileCompletion(profile: {
  fullName: string;
  email: string;
  college: string;
  branch: string;
  graduationYear: string;
  linkedinUrl: string;
  githubUrl: string;
  skills: string[];
}): number {
  const fields = [
    profile.fullName,
    profile.email,
    profile.college,
    profile.branch,
    profile.graduationYear,
    profile.linkedinUrl,
    profile.githubUrl,
    profile.skills.length > 0 ? 'completed' : '',
  ];

  const completed = fields.filter(
    (value) => value.trim().length > 0
  ).length;

  return Math.round((completed / fields.length) * 100);
}

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function mapApplicationStatus(status: string): ApplicationStatus {
  const statusMap: Record<string, ApplicationStatus> = {
    new: 'Applied',
    under_review: 'Under Review',
    shortlisted: 'Shortlisted',
    interview: 'Interview',
    selected: 'Selected',
    rejected: 'Rejected',
  };

  return statusMap[status] ?? 'Applied';
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function mapInternship(
  row: DbInternship,
  applied: boolean
): Internship {
  const stipendValue = Number(row.stipend_amount ?? 0);

  const stipend = stipendValue
    ? `₹${stipendValue.toLocaleString('en-IN')} / ${row.stipend_period.replace('_', ' ')}`
    : 'Unpaid';

  return {
    id: row.id,
    title: row.title,
    company: row.company_name,
    location: row.location,
    workMode: row.work_mode,
    branch: row.branch,
    stipend,
    stipendValue,
    duration: `${row.duration_months} months`,
    deadline: formatDate(row.deadline),
    matchPercent: 0,
    skills: row.required_skills ?? [],
    description: row.description,
    applied,
    postedTimestamp: new Date(row.created_at).getTime(),
  };
}

function mapApplication(row: DbApplication): CandidateApplication {
  const internship = Array.isArray(row.internships)
    ? row.internships[0]
    : row.internships;

  return {
    id: row.id,
    company: internship?.company_name ?? 'Company',
    internshipTitle: internship?.title ?? 'Internship',
    appliedDate: formatDate(row.applied_at),
    status: mapApplicationStatus(row.status),
    lastUpdated: formatDate(row.updated_at),
  };
}

function calculateCandidateStats(
  applications: CandidateApplication[],
  candidateCourses: DbCandidateCourse[]
): CandidateStats {
  return {
    totalApplications: applications.length,
    underReview: applications.filter(
      (item) => item.status === 'Under Review'
    ).length,
    shortlisted: applications.filter(
      (item) => item.status === 'Shortlisted'
    ).length,
    selected: applications.filter(
      (item) => item.status === 'Selected'
    ).length,
    coursesDone: candidateCourses.filter(
      (course) =>
        course.status.toLowerCase() === 'completed' ||
        course.completed_at !== null ||
        course.progress_percent >= 100
    ).length,
    // Certificate records are not stored in the current Supabase schema.
    verifiedCerts: 0,
  };
}

function getLocalDateKey(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatActivityDate(value: string): string {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

function buildWeeklyActivity(
  applications: DbApplication[],
  candidateCourses: DbCandidateCourse[]
): ActivityBarPoint[] {
  const counts = new Map<string, number>();
  const today = new Date();
  const dates: Date[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - offset
    );
    dates.push(date);
    counts.set(getLocalDateKey(date), 0);
  }

  const recordActivity = (timestamp: string | null | undefined) => {
    if (!timestamp) return;

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return;

    const key = getLocalDateKey(date);
    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  };

  applications.forEach((application) => {
    recordActivity(application.applied_at);

    if (application.updated_at !== application.applied_at) {
      recordActivity(application.updated_at);
    }
  });

  candidateCourses.forEach((course) => {
    recordActivity(course.enrolled_at);

    const isCompleted =
      course.status.toLowerCase() === 'completed' ||
      course.progress_percent >= 100;

    if (course.completed_at) {
      recordActivity(course.completed_at);
    } else if (isCompleted) {
      recordActivity(course.updated_at);
    }
  });

  const maxCount = Math.max(0, ...counts.values());

  return dates.map((date) => {
    const count = counts.get(getLocalDateKey(date)) ?? 0;

    return {
      day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      percentage:
        maxCount === 0 ? 0 : Math.round((count / maxCount) * 100),
      ...(getLocalDateKey(date) === getLocalDateKey(today)
        ? { highlight: 'primary' as const }
        : {}),
    };
  });
}

function buildActivityFeed(
  applications: DbApplication[],
  candidateCourses: DbCandidateCourse[]
): ActivityFeedItem[] {
  const events: ActivityEvent[] = [];

  applications.forEach((application) => {
    const internship = Array.isArray(application.internships)
      ? application.internships[0]
      : application.internships;
    const role = internship?.title ?? 'Internship';
    const company = internship?.company_name ?? 'Company';
    const status = mapApplicationStatus(application.status);

    const statusChanged =
      new Date(application.updated_at).getTime() >
      new Date(application.applied_at).getTime();

    events.push({
      id: `application-${application.id}`,
      title: statusChanged
        ? 'Application status updated'
        : 'Internship application submitted',
      subtitle: `${role} at ${company} · ${formatActivityDate(
        statusChanged ? application.updated_at : application.applied_at
      )}`,
      badgeText: status,
      badgeTone:
        status === 'Selected' || status === 'Shortlisted'
          ? 'success'
          : status === 'Under Review' || status === 'Interview'
            ? 'violet'
            : 'neutral',
      timestamp: statusChanged
        ? application.updated_at
        : application.applied_at,
    });
  });

  candidateCourses.forEach((course) => {
    const courseRelation = Array.isArray(course.courses)
      ? course.courses[0]
      : course.courses;
    const courseTitle = courseRelation?.title ?? 'Course';
    const isCompleted =
      course.status.toLowerCase() === 'completed' ||
      course.completed_at !== null ||
      course.progress_percent >= 100;

    if (course.completed_at || isCompleted) {
      const timestamp = course.completed_at ?? course.updated_at;

      events.push({
        id: `course-completed-${course.id}`,
        title: 'Course completed',
        subtitle: `${courseTitle} · ${formatActivityDate(timestamp)}`,
        badgeText: 'Completed',
        badgeTone: 'success',
        timestamp,
      });
    } else if (course.enrolled_at) {
      events.push({
        id: `course-enrolled-${course.id}`,
        title: 'Course enrolled',
        subtitle: `${courseTitle} · ${formatActivityDate(course.enrolled_at)}`,
        badgeText: 'Enrolled',
        badgeTone: 'violet',
        timestamp: course.enrolled_at,
      });
    }
  });

  return events
    .sort(
      (first, second) =>
        new Date(second.timestamp).getTime() -
        new Date(first.timestamp).getTime()
    )
    .slice(0, 8)
    .map(({ timestamp: _timestamp, ...item }) => item);
}

export const candidateService = {
  
async getWorkspace(): Promise<CandidateWorkspacePayload> {
  const workspace = await apiRequest(
    '/candidate/workspace',
    undefined,
    () => ({
      profile: { ...initialCandidateProfile },
      stats: {
        totalApplications: 0,
        underReview: 0,
        shortlisted: 0,
        selected: 0,
        coursesDone: 0,
        verifiedCerts: 0,
      },
      weeklyActivity: [],
      activityFeed: [],
      courses: [...initialCourses],
      roadmapPhases: [],
      internships: [...initialInternships],
      applications: [...initialCandidateApplications],
      certificates: [],
      resume: { ...initialResumeData },
    })
  );

  const supabase = getSupabaseClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw new Error(`Unable to identify candidate: ${authError.message}`);
  }

  if (!user) {
    throw new Error('You must be signed in to access your candidate profile.');
  }

  const [
    { data: profileData, error: profileError },
    { data: candidateData, error: candidateError },
    { data: internshipRows, error: internshipError },
    { data: applicationRows, error: applicationError },
    { data: candidateCourseRows, error: candidateCourseError },
    courses,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('id', user.id)
      .single(),

    supabase
      .from('candidate_profiles')
      .select(
        'college, branch, graduation_year, linkedin_url, github_url, skills'
      )
      .eq('profile_id', user.id)
      .maybeSingle(),

    supabase
      .from('internships')
      .select('*')
      .eq('status', 'active')
      .gte('deadline', new Date().toISOString().slice(0, 10))
      .order('created_at', { ascending: false }),

    supabase
      .from('applications')
      .select(
        'id, internship_id, status, applied_at, updated_at, internships(title, company_name)'
      )
      .eq('candidate_id', user.id)
      .order('applied_at', { ascending: false }),

    supabase
      .from('candidate_courses')
      .select(
        'id, status, progress_percent, enrolled_at, completed_at, created_at, updated_at, courses(title)'
      )
      .eq('candidate_id', user.id),

    courseService.getCourses(),
  ]);

  if (profileError) {
    throw new Error(`Unable to load candidate account: ${profileError.message}`);
  }

  if (candidateError) {
    throw new Error(`Unable to load candidate details: ${candidateError.message}`);
  }

  if (internshipError) {
    throw new Error(`Unable to load internships: ${internshipError.message}`);
  }

  if (applicationError) {
    throw new Error(`Unable to load applications: ${applicationError.message}`);
  }

  if (candidateCourseError) {
    throw new Error(
      `Unable to load course progress: ${candidateCourseError.message}`
    );
  }

  const dbApplications = (applicationRows ?? []) as unknown as DbApplication[];
  const dbCandidateCourses = (candidateCourseRows ?? []) as unknown as DbCandidateCourse[];

  const applications = dbApplications.map(mapApplication);

  const appliedInternshipIds = new Set(
    (applicationRows ?? []).map((item) => item.internship_id)
  );

  const internships = (
    (internshipRows ?? []) as DbInternship[]
  ).map((item) =>
    mapInternship(item, appliedInternshipIds.has(item.id))
  );

  const fullName =
    profileData.full_name || workspace.profile.fullName;

  const profile: CandidateProfile = {
    ...workspace.profile,
    id: user.id,
    initials: getInitials(fullName),
    fullName,
    email: profileData.email || user.email || '',
    college: candidateData?.college || '',
    branch: candidateData?.branch || '',
    graduationYear: candidateData?.graduation_year || '',
    linkedinUrl: candidateData?.linkedin_url || '',
    githubUrl: candidateData?.github_url || '',
    skills: candidateData?.skills || [],
  };

  profile.profileCompletion = calculateProfileCompletion(profile);

  return {
    ...workspace,
    profile,
    internships,
    applications,
    courses,
    roadmapPhases: [],
    weeklyActivity: buildWeeklyActivity(
      dbApplications,
      dbCandidateCourses
    ),
    activityFeed: buildActivityFeed(
      dbApplications,
      dbCandidateCourses
    ),
    stats: calculateCandidateStats(
      applications,
      dbCandidateCourses
    ),
  };
  },

  async submitApplication(
    internship: Internship
  ): Promise<CandidateApplication> {
    const supabase = getSupabaseClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error(
        authError?.message || 'Please sign in before applying.'
      );
    }

    const { data, error } = await supabase
      .from('applications')
      .insert({
        internship_id: internship.id,
        candidate_id: user.id,
      })
      .select('id, internship_id, status, applied_at, updated_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('You have already applied for this internship.');
      }

      throw new Error(`Application failed: ${error.message}`);
    }

    return {
      id: data.id,
      company: internship.company,
      internshipTitle: internship.title,
      appliedDate: formatDate(data.applied_at),
      status: mapApplicationStatus(data.status),
      lastUpdated: formatDate(data.updated_at),
    };
  },

  async uploadCertificate(
    title: string,
    issuer: string,
    platform: string
  ): Promise<Certificate> {
    return apiRequest(
      '/candidate/certificates',
      {
        method: 'POST',
        body: JSON.stringify({ title, issuer, platform }),
      },
      () => ({
        id: `cert-${Date.now()}`,
        issuer: issuer || 'Coursera',
        platform: platform || 'Online Registry',
        title: title || 'Distributed ML Systems Credential',
        credentialId: `CS-${Math.floor(10000 + Math.random() * 89999)}`,
        dateLabel: `Uploaded ${new Date().toLocaleDateString('en-IN')}`,
        status: 'Review Required',
        verificationNote: 'Awaiting issuer check',
      })
    );
  },

  async saveProfile(
    profile: CandidateProfile
  ): Promise<CandidateProfile> {
    const supabase = getSupabaseClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error(
        authError?.message || 'You must be signed in to update your profile.'
      );
    }

    const { data: updatedProfile, error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: profile.fullName.trim(),
      })
      .eq('id', user.id)
      .eq('role', 'candidate')
      .select('id, full_name, email')
      .single();

    if (profileError) {
      throw new Error(`Unable to update account: ${profileError.message}`);
    }

    const { error: candidateError } = await supabase
      .from('candidate_profiles')
      .update({
        college: profile.college.trim() || null,
        linkedin_url: profile.linkedinUrl.trim() || null,
        github_url: profile.githubUrl.trim() || null,
      })
      .eq('profile_id', user.id);

    if (candidateError) {
      throw new Error(
        `Unable to update candidate details: ${candidateError.message}`
      );
    }

    const savedProfile: CandidateProfile = {
      ...profile,
      id: updatedProfile.id,
      fullName: updatedProfile.full_name || '',
      email: updatedProfile.email || user.email || '',
      initials: getInitials(updatedProfile.full_name || ''),
    };

    savedProfile.profileCompletion =
      calculateProfileCompletion(savedProfile);

    return savedProfile;
  },

  async saveResume(resume: ResumeData): Promise<ResumeData> {
    return apiRequest(
      '/candidate/resume',
      { method: 'PUT', body: JSON.stringify(resume) },
      () => ({ ...resume })
    );
  },
};
