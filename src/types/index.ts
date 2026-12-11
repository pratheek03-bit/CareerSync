export type UserRole = 'candidate' | 'employer' | 'admin';
export type AuthMode = 'login' | 'signup';
export type ThemeMode = 'dark' | 'light';

export type EngineeringBranch =
  | 'Computer Science & AI'
  | 'Electronics & Embedded Systems'
  | 'Information Technology'
  | 'Mechanical & Core Engineering'
  | 'Electrical Engineering';

export type InternshipBranch = 'All' | 'Software' | 'AI/ML' | 'Embedded' | 'Core';
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export type CourseStatus =
  | 'Available'
  | 'Enrolled'
  | 'Saved'
  | 'Completed';
export type CourseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type CourseProvider = 'Coursera' | 'NPTEL' | 'edX' | 'freeCodeCamp';

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export type CertificateStatus = 'Verified' | 'Review Required' | 'Invalid';

export type ListingStatus = 'Active' | 'Draft' | 'Closed';

export type ApplicantQueueStatus = 'New' | 'Shortlisted' | 'Rejected';

export type VerificationStatus = 'Pending Review' | 'Approved' | 'Additional Info Requested' | 'Rejected';

export interface ActivityBarPoint {
  day: string;
  percentage: number;
  highlight?: 'primary' | 'violet' | 'default';
}

export interface CandidateProfile {
  id: string;
  initials: string;
  fullName: string;
  email: string;
  college: string;
  branch: string;
  graduationYear: string;
  targetRole: string;
  linkedinUrl: string;
  githubUrl: string;
  skills: string[];
  learningSkills: string[];
  profileCompletion: number;
  careerReadiness: number;
  oneClickReady: boolean;
}

export interface CandidateStats {
  totalApplications: number;
  underReview: number;
  shortlisted: number;
  selected: number;
  coursesDone: number;
  verifiedCerts: number;
}

export interface ActivityFeedItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone: 'success' | 'violet' | 'neutral';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  provider: CourseProvider;
  difficulty: CourseDifficulty;
  durationHours: number;
  status: CourseStatus;
  progressPercent?: number;
  url: string;
  skillGapTag?: string;
}

export interface RoadmapTask {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseLabel: string;
  title: string;
  tasks: RoadmapTask[];
  recommendedNote: string;
  estimatedHours: number;
}

export interface Internship {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: WorkMode;
  branch: Exclude<InternshipBranch, 'All'>;
  stipend: string;
  stipendValue: number;
  duration: string;
  deadline: string;
  matchPercent: number;
  skills: string[];
  description: string;
  applied: boolean;
  postedTimestamp: number;
}

export interface CandidateApplication {
  id: string;
  company: string;
  internshipTitle: string;
  appliedDate: string;
  status: ApplicationStatus;
  lastUpdated: string;
}

export interface Certificate {
  id: string;
  issuer: string;
  platform: string;
  title: string;
  credentialId: string;
  dateLabel: string;
  status: CertificateStatus;
  verificationNote: string;
}

export interface ResumeData {
  fullName: string;
  email: string;
  university: string;
  degreeLine: string;
  summary: string;
  keyProject: string;
  template: 'Engineering Minimal (ATS)' | 'Technical Two-Column';
  skillsLine: string;
}

export interface EmployerProfile {
  id: string;
  name: string;
  workEmail: string;
  companyName: string;
  website: string;
  industry: string;
  companySize: string;
  location: string;
  description: string;
  verified: boolean;
}

export interface EmployerStats {
  activeInternships: number;
  totalApplicants: number;
  pendingReviews: number;
  shortlisted: number;
  selected: number;
}

export interface EmployerInternship {
  id: string;
  title: string;
  targetBranch: string;
  stipend: string;
  durationAndMode: string;
  openingsAndGradYear: string;
  deadline: string;
  requiredSkills: string[];
  description: string;
  status: ListingStatus;
  applicantsCount: number;
}

export interface EmployerApplicant {
  id: string;
  candidateName: string;
  college: string;
  branch: string;
  graduationYear: string;
  appliedRole: string;
  verifiedCertsCount: number;
  status: ApplicantQueueStatus;
  skills: string[];
  projectSummary: string;
  appliedAt: string;
}

export interface ShortlistedCandidate {
  id: string;
  candidateName: string;
  roleTitle: string;
  shortlistedDate: string;
  interviewStage: string;
  interviewScheduled?: boolean;
}

export interface EmployerNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}

export interface AdminStats {
  registeredCandidates: number;
  totalEmployers: number;
  verifiedEmployers: number;
  pendingVerifications: number;
  activeInternships: number;
  totalApplications: number;
  reportedListings: number;
  certDisputes: number;
}

export interface AdminCandidateRecord {
  id: string;
  fullName: string;
  college: string;
  graduationYear: string;
  status: 'Active' | 'Suspended';
  reportsCount: number;
}

export interface AdminEmployerRecord {
  id: string;
  companyName: string;
  domain: string;
  verified: boolean;
  activeInternships: number;
  status: 'Active' | 'Deactivated';
}

export interface VerificationRequest {
  id: string;
  companyName: string;
  email: string;
  website: string;
  submittedDate: string;
  documents: string;
  status: VerificationStatus;
}

export interface ModerationReport {
  id: string;
  internshipTitle: string;
  employerName: string;
  reason: string;
  reportsCount: number;
  status: 'Flagged' | 'Removed' | 'Approved';
}

export interface CertificateDispute {
  id: string;
  caseNumber: string;
  courseTitle: string;
  candidateName: string;
  issuer: string;
  credentialId: string;
  status: 'Evidence Review' | 'Verified' | 'Invalid';
  evidenceNote?: string;
}

export interface AdminAnalytics {
  verificationApprovalRate: string;
  avgModerationSla: string;
  monthlyActiveStudents: number;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  adminEmail: string;
  target: string;
  timestamp: string;
  outcome: 'Success' | 'Flagged';
}

export interface AuthCandidateSignupPayload {
  email: string;
  password: string;
  otpCode: string;
  fullName: string;
  college: string;
  branch: string;
  graduationYear: string;
  linkedinUrl?: string;
  githubUrl?: string;
  skills: string[];
  acceptedTerms: boolean;
}

export interface AuthEmployerSignupPayload {
  fullName: string;
  workEmail: string;
  password: string;
  companyName: string;
  website: string;
  industry: string;
  companySize: string;
  description: string;
  acceptedTerms: boolean;
}

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

/**
 * Provisional database table contracts aligned with the expected Supabase PostgreSQL schema.
 * Authoritative role (`candidate` | `employer` | `admin`) and `account_status` (`active` | `suspended`)
 * MUST be enforced on the database via triggers and Row-Level Security (RLS) policies.
 */
export type AccountStatus = 'active' | 'suspended';
export type EmployerVerificationStatus = 'pending' | 'approved' | 'rejected' | 'info_requested';

export interface DbProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface DbCandidateProfile {
  id: string;
  profile_id: string;
  college: string | null;
  branch: string | null;
  graduation_year: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  skills: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface DbEmployerProfile {
  id: string;
  profile_id: string;
  company_name: string;
  website: string | null;
  industry: string | null;
  company_size: string | null;
  description: string | null;
  verification_status: EmployerVerificationStatus;
  created_at: string;
  updated_at: string;
}

export interface AuthOutcome {
  status:
    | 'authenticated'
    | 'confirmation_required'
    | 'recovery_sent'
    | 'password_updated'
    | 'signed_out';
  email?: string;
  redirectTo?: string;
  message?: string;
  profile?: DbProfile | null;
}

