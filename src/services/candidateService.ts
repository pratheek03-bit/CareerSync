import {
  candidateWeeklyActivity,
  initialCandidateActivityFeed,
  initialCandidateApplications,
  initialCandidateProfile,
  initialCandidateStats,
  initialCertificates,
  initialCourses,
  initialInternships,
  initialResumeData,
  initialRoadmapPhases,
} from '../data/mockData';
import {
  ActivityBarPoint,
  ActivityFeedItem,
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

export const candidateService = {
  async getWorkspace(): Promise<CandidateWorkspacePayload> {
    return apiRequest('/candidate/workspace', undefined, () => ({
      profile: { ...initialCandidateProfile },
      stats: { ...initialCandidateStats },
      weeklyActivity: [...candidateWeeklyActivity],
      activityFeed: [...initialCandidateActivityFeed],
      courses: [...initialCourses],
      roadmapPhases: initialRoadmapPhases.map((p) => ({
        ...p,
        tasks: p.tasks.map((t) => ({ ...t })),
      })),
      internships: [...initialInternships],
      applications: [...initialCandidateApplications],
      certificates: [...initialCertificates],
      resume: { ...initialResumeData },
    }));
  },

  async submitApplication(internship: Internship): Promise<CandidateApplication> {
    return apiRequest(
      `/candidate/applications/${internship.id}`,
      { method: 'POST' },
      () => ({
        id: `app-${Date.now()}`,
        company: internship.company,
        internshipTitle: internship.title,
        appliedDate: 'Dec 11, 2026',
        status: 'Applied',
        lastUpdated: 'Just now',
      })
    );
  },

  async uploadCertificate(title: string, issuer: string, platform: string): Promise<Certificate> {
    return apiRequest(
      '/candidate/certificates',
      { method: 'POST', body: JSON.stringify({ title, issuer, platform }) },
      () => ({
        id: `cert-${Date.now()}`,
        issuer: issuer || 'Coursera',
        platform: platform || 'Online Registry',
        title: title || 'Distributed ML Systems Credential',
        credentialId: `CS-${Math.floor(10000 + Math.random() * 89999)}`,
        dateLabel: 'Uploaded Dec 11, 2026',
        status: 'Review Required',
        verificationNote: 'Awaiting issuer check',
      })
    );
  },

  async saveProfile(profile: CandidateProfile): Promise<CandidateProfile> {
    return apiRequest(
      '/candidate/profile',
      { method: 'PUT', body: JSON.stringify(profile) },
      () => ({ ...profile })
    );
  },

  async saveResume(resume: ResumeData): Promise<ResumeData> {
    return apiRequest(
      '/candidate/resume',
      { method: 'PUT', body: JSON.stringify(resume) },
      () => ({ ...resume })
    );
  },
};
