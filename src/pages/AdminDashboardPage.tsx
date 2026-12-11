import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Building2,
  Gavel,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import {
  AdminDirectoryAndQueues,
  AdminOverviewTab,
  AdminTabId,
} from '../components/admin/AdminTabs';
import { SidebarLayout, SidebarNavItem } from '../components/common/SidebarLayout';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { adminService, AdminWorkspacePayload } from '../services/adminService';
import { VerificationStatus } from '../types';

const NAV_ITEMS: SidebarNavItem<AdminTabId>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'candidates', label: 'Candidates', icon: GraduationCap },
  { id: 'employers', label: 'Employers', icon: Building2 },
  { id: 'verification', label: 'Employer Verification', icon: ShieldCheck },
  { id: 'moderation', label: 'Internship Moderation', icon: Gavel },
  { id: 'certificates', label: 'Certificate Verification', icon: Award },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'audit', label: 'Audit Logs', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const VALID_TABS = new Set<AdminTabId>(NAV_ITEMS.map((i) => i.id));

export function AdminDashboardPage() {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();

  const activeTab: AdminTabId =
    tab && VALID_TABS.has(tab as AdminTabId) ? (tab as AdminTabId) : 'overview';

  const [workspace, setWorkspace] = useState<AdminWorkspacePayload | null>(null);

  useEffect(() => {
    adminService.getWorkspace().then(setWorkspace);
  }, []);

  const handleSelectTab = (nextTab: AdminTabId) => {
    if (nextTab === 'overview') {
      navigate('/admin/dashboard');
    } else {
      navigate(`/admin/${nextTab}`);
    }
  };

  if (!workspace) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex items-center justify-center">
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Loading Admin Console...
        </p>
      </div>
    );
  }

  const appendLog = async (action: string, target: string) => {
    const newLog = await adminService.recordAuditLog(action, target);
    setWorkspace((prev) =>
      prev ? { ...prev, auditLogs: [newLog, ...prev.auditLogs] } : prev
    );
  };

  const handleToggleCandidateStatus = (id: string) => {
    const target = workspace.candidates.find((c) => c.id === id);
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            candidates: prev.candidates.map((c) =>
              c.id === id
                ? { ...c, status: c.status === 'Active' ? 'Suspended' : 'Active' }
                : c
            ),
          }
        : prev
    );
    if (target) {
      appendLog(
        target.status === 'Active' ? 'CANDIDATE_SUSPENDED' : 'CANDIDATE_RESTORED',
        target.fullName
      );
    }
    showToast('Administrative decision logged');
  };

  const handleToggleEmployerStatus = (id: string) => {
    const target = workspace.employers.find((e) => e.id === id);
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            employers: prev.employers.map((e) =>
              e.id === id
                ? { ...e, status: e.status === 'Active' ? 'Deactivated' : 'Active' }
                : e
            ),
          }
        : prev
    );
    if (target) {
      appendLog(
        target.status === 'Active' ? 'EMPLOYER_DEACTIVATED' : 'EMPLOYER_REACTIVATED',
        target.companyName
      );
    }
    showToast('Administrative decision logged');
  };

  
const handleVerificationDecision = async (
  id: string,
  status: VerificationStatus,
  actionName: string
) => {
  const target = workspace.verificationRequests.find((request) => request.id === id);

  if (!target) {
    showToast('Employer verification record not found');
    return;
  }

  try {
    const updatedRequest = await adminService.updateEmployerVerification(id, status);

    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            verificationRequests: prev.verificationRequests.map((request) =>
              request.id === id ? updatedRequest : request
            ),
            stats: {
              ...prev.stats,
              verifiedEmployers:
                prev.stats.verifiedEmployers +
                (status === 'Approved' && target.status !== 'Approved' ? 1 : 0) -
                (target.status === 'Approved' && status !== 'Approved' ? 1 : 0),
              pendingVerifications: Math.max(
                0,
                prev.stats.pendingVerifications +
                  (target.status === 'Pending Review' ? -1 : 0) +
                  (status === 'Pending Review' ? 1 : 0)
              ),
            },
          }
        : prev
    );

    await appendLog(actionName, target.companyName);
    showToast(`Employer verification updated: ${status}`);
  } catch (error) {
    console.error('Employer verification failed:', error);
    showToast(
      error instanceof Error
        ? error.message
        : 'Unable to update employer verification'
    );
  }
};


  const handleModerationDecision = (id: string, status: 'Removed' | 'Approved') => {
    const target = workspace.moderationReports.find((m) => m.id === id);
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            moderationReports: prev.moderationReports.map((m) =>
              m.id === id ? { ...m, status } : m
            ),
            stats: {
              ...prev.stats,
              reportedListings: Math.max(0, prev.stats.reportedListings - 1),
            },
          }
        : prev
    );
    if (target) {
      appendLog(
        status === 'Removed' ? 'LISTING_REMOVED' : 'LISTING_APPROVED',
        target.internshipTitle
      );
    }
    showToast('Administrative decision logged');
  };

  const handleCertificateDecision = (
    id: string,
    outcome: 'Verified' | 'Invalid',
    note: string
  ) => {
    const target = workspace.certificateDisputes.find((d) => d.id === id);
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            certificateDisputes: prev.certificateDisputes.map((d) =>
              d.id === id ? { ...d, status: outcome, evidenceNote: note } : d
            ),
            stats: {
              ...prev.stats,
              certDisputes: Math.max(0, prev.stats.certDisputes - 1),
            },
          }
        : prev
    );
    if (target) {
      appendLog(
        outcome === 'Verified' ? 'CERT_VERIFIED' : 'CERT_MARKED_INVALID',
        target.credentialId
      );
    }
    showToast(`Certificate case recorded as ${outcome}`);
  };

  return (
    <SidebarLayout
      brandVariant="admin"
      sidebarWidthClass="lg:w-72"
      navAriaLabel="Admin console"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      bottomSlot={
        <div className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-col gap-gutter-xs">
          <p className="font-label text-label-lg">Admin Console</p>
          <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
            /admin/dashboard · Restricted
          </p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              showToast('Signed out successfully');
              navigate('/auth', { replace: true });
            }}
            className="w-full mt-2 inline-flex items-center justify-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card font-label text-label-md transition duration-state-change"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      }
    >
      {activeTab === 'overview' ? (
        <AdminOverviewTab
          stats={workspace.stats}
          platformActivity={workspace.platformActivity}
          onNavigateTab={handleSelectTab}
        />
      ) : (
        <AdminDirectoryAndQueues
          activeTab={activeTab}
          candidates={workspace.candidates}
          employers={workspace.employers}
          verificationRequests={workspace.verificationRequests}
          moderationReports={workspace.moderationReports}
          certificateDisputes={workspace.certificateDisputes}
          analytics={workspace.analytics}
          auditLogs={workspace.auditLogs}
          onToggleCandidateStatus={handleToggleCandidateStatus}
          onToggleEmployerStatus={handleToggleEmployerStatus}
          onVerificationDecision={handleVerificationDecision}
          onModerationDecision={handleModerationDecision}
          onCertificateDecision={handleCertificateDecision}
        />
      )}
    </SidebarLayout>
  );
}
