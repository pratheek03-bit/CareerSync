import {
  adminPlatformActivity,
  initialAdminAnalytics,
  initialAdminCandidates,
  initialAdminEmployers,
  initialAdminStats,
  initialAuditLogs,
  initialCertificateDisputes,
  initialModerationReports,
  initialVerificationRequests,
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
} from '../types';
import { apiRequest } from './apiClient';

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

export const adminService = {
  async getWorkspace(): Promise<AdminWorkspacePayload> {
    return apiRequest('/admin/workspace', undefined, () => ({
      stats: { ...initialAdminStats },
      platformActivity: [...adminPlatformActivity],
      candidates: [...initialAdminCandidates],
      employers: [...initialAdminEmployers],
      verificationRequests: [...initialVerificationRequests],
      moderationReports: [...initialModerationReports],
      certificateDisputes: [...initialCertificateDisputes],
      analytics: { ...initialAdminAnalytics },
      auditLogs: [...initialAuditLogs],
    }));
  },

  async recordAuditLog(action: string, target: string): Promise<AuditLogEntry> {
    return apiRequest(
      '/admin/audit-logs',
      { method: 'POST', body: JSON.stringify({ action, target }) },
      () => ({
        id: `log-${Date.now()}`,
        action,
        adminEmail: 'admin.kiran@careersync.io',
        target,
        timestamp: 'Dec 11, 2026 Now',
        outcome: 'Success',
      })
    );
  },
};
