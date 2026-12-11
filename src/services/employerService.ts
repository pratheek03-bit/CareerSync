import {
  employerWeeklyActivity,
  initialEmployerApplicants,
  initialEmployerInternships,
  initialEmployerNotifications,
  initialEmployerProfile,
  initialEmployerStats,
  initialShortlistedCandidates,
} from '../data/mockData';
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
import { apiRequest } from './apiClient';

export interface EmployerWorkspacePayload {
  profile: EmployerProfile;
  stats: EmployerStats;
  weeklyActivity: ActivityBarPoint[];
  internships: EmployerInternship[];
  applicants: EmployerApplicant[];
  shortlisted: ShortlistedCandidate[];
  notifications: EmployerNotification[];
}

export const employerService = {
  async getWorkspace(): Promise<EmployerWorkspacePayload> {
    return apiRequest('/employer/workspace', undefined, () => ({
      profile: { ...initialEmployerProfile },
      stats: { ...initialEmployerStats },
      weeklyActivity: [...employerWeeklyActivity],
      internships: [...initialEmployerInternships],
      applicants: [...initialEmployerApplicants],
      shortlisted: [...initialShortlistedCandidates],
      notifications: [...initialEmployerNotifications],
    }));
  },

  async publishInternship(
    payload: Omit<EmployerInternship, 'id' | 'applicantsCount' | 'status'>,
    status: ListingStatus
  ): Promise<EmployerInternship> {
    return apiRequest(
      '/employer/internships',
      { method: 'POST', body: JSON.stringify({ ...payload, status }) },
      () => ({
        ...payload,
        id: `emp-int-${Date.now()}`,
        status,
        applicantsCount: 0,
      })
    );
  },

  async updateApplicantDecision(
    applicantId: string,
    decision: ApplicantQueueStatus
  ): Promise<{ id: string; status: ApplicantQueueStatus }> {
    return apiRequest(
      `/employer/applicants/${applicantId}`,
      { method: 'PATCH', body: JSON.stringify({ status: decision }) },
      () => ({ id: applicantId, status: decision })
    );
  },

  async saveCompanyProfile(profile: EmployerProfile): Promise<EmployerProfile> {
    return apiRequest(
      '/employer/profile',
      { method: 'PUT', body: JSON.stringify(profile) },
      () => ({ ...profile })
    );
  },
};
