import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  Briefcase,
  Building2,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  Star,
  Users,
} from 'lucide-react';
import { SidebarLayout, SidebarNavItem } from '../components/common/SidebarLayout';
import {
  EmployerApplicantsTab,
  EmployerInternshipsTab,
  EmployerOverviewTab,
  EmployerPublishTab,
  EmployerSecondaryTabs,
  EmployerTabId,
} from '../components/employer/EmployerTabs';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { employerService, EmployerWorkspacePayload } from '../services/employerService';
import {
  ApplicantQueueStatus,
  EmployerInternship,
  EmployerProfile,
  ListingStatus,
} from '../types';

const NAV_ITEMS: SidebarNavItem<EmployerTabId>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'internships', label: 'My Internships', icon: Briefcase },
  { id: 'publish', label: 'Publish Internship', icon: PlusCircle },
  { id: 'applicants', label: 'Applicants', icon: Users },
  { id: 'shortlisted', label: 'Shortlisted', icon: Star },
  { id: 'company', label: 'Company Profile', icon: Building2 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const VALID_TABS = new Set<EmployerTabId>(NAV_ITEMS.map((i) => i.id));

export function EmployerDashboardPage() {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();

  const activeTab: EmployerTabId =
    tab && VALID_TABS.has(tab as EmployerTabId) ? (tab as EmployerTabId) : 'overview';

  const [workspace, setWorkspace] = useState<EmployerWorkspacePayload | null>(null);

  useEffect(() => {
    employerService.getWorkspace().then(setWorkspace);
  }, []);

  const handleSelectTab = (nextTab: EmployerTabId) => {
    if (nextTab === 'overview') {
      navigate('/employer/dashboard');
    } else {
      navigate(`/employer/${nextTab}`);
    }
  };

  if (!workspace) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex items-center justify-center">
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Loading Employer Hub...
        </p>
      </div>
    );
  }

  const handleCloseOrDelete = (target: EmployerInternship) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      if (target.status === 'Draft') {
        return {
          ...prev,
          internships: prev.internships.filter((i) => i.id !== target.id),
        };
      }
      return {
        ...prev,
        internships: prev.internships.map((i) =>
          i.id === target.id ? { ...i, status: 'Closed' } : i
        ),
        stats: {
          ...prev.stats,
          activeInternships: Math.max(0, prev.stats.activeInternships - 1),
        },
      };
    });
    showToast(target.status === 'Draft' ? 'Draft deleted' : 'Listing closed');
  };

  const handlePublishListing = async (
    payload: Omit<EmployerInternship, 'id' | 'applicantsCount' | 'status'>,
    status: ListingStatus
  ) => {
    const created = await employerService.publishInternship(payload, status);
    setWorkspace((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        internships: [created, ...prev.internships],
        stats:
          status === 'Active'
            ? { ...prev.stats, activeInternships: prev.stats.activeInternships + 1 }
            : prev.stats,
      };
    });
    showToast(status === 'Active' ? 'Internship published live' : 'Listing saved as draft');
  };

  const handleApplicantDecision = async (
    applicantId: string,
    decision: ApplicantQueueStatus
  ) => {
    await employerService.updateApplicantDecision(applicantId, decision);
    setWorkspace((prev) => {
      if (!prev) return prev;
      const target = prev.applicants.find((a) => a.id === applicantId);
      const nextShortlisted =
        decision === 'Shortlisted' &&
        target &&
        !prev.shortlisted.some((s) => s.candidateName === target.candidateName)
          ? [
              {
                id: `short-${Date.now()}`,
                candidateName: target.candidateName,
                roleTitle: target.appliedRole,
                shortlistedDate: 'Dec 11, 2026',
                interviewStage: 'Technical Round 1',
                interviewScheduled: false,
              },
              ...prev.shortlisted,
            ]
          : prev.shortlisted;

      return {
        ...prev,
        applicants: prev.applicants.map((a) =>
          a.id === applicantId ? { ...a, status: decision } : a
        ),
        shortlisted: nextShortlisted,
        stats: {
          ...prev.stats,
          pendingReviews: Math.max(0, prev.stats.pendingReviews - 1),
          shortlisted:
            decision === 'Shortlisted' ? prev.stats.shortlisted + 1 : prev.stats.shortlisted,
        },
      };
    });
    showToast(`Candidate marked as ${decision}`);
  };

  const handleScheduleInterview = (shortlistId: string) => {
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            shortlisted: prev.shortlisted.map((s) =>
              s.id === shortlistId ? { ...s, interviewScheduled: true } : s
            ),
          }
        : prev
    );
    showToast('Interview invite link opened');
  };

  const handleSaveCompany = async (nextCompany: EmployerProfile) => {
    const saved = await employerService.saveCompanyProfile(nextCompany);
    setWorkspace((prev) => (prev ? { ...prev, profile: saved } : prev));
    showToast('Company profile saved');
  };

  return (
    <SidebarLayout
      navAriaLabel="Employer workspace"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      bottomSlot={
        <div className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-col gap-gutter-xs">
          <p className="font-label text-label-lg text-light-on-card dark:text-on-bento-card truncate">
            {workspace.profile.companyName}
          </p>
          <p className="font-body text-body-sm text-light-muted dark:text-text-muted truncate">
            Employer Hub · /employer/dashboard
          </p>
          <span className="inline-flex items-center gap-1 self-start mt-1 px-2.5 py-1 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint font-label text-label-md">
            <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Verified Employer</span>
          </span>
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
      {activeTab === 'overview' && (
        <EmployerOverviewTab
          stats={workspace.stats}
          weeklyActivity={workspace.weeklyActivity}
          recentApplicants={workspace.applicants}
          onNavigateTab={handleSelectTab}
        />
      )}
      {activeTab === 'internships' && (
        <EmployerInternshipsTab
          internships={workspace.internships}
          onNavigateTab={handleSelectTab}
          onCloseOrDelete={handleCloseOrDelete}
        />
      )}
      {activeTab === 'publish' && <EmployerPublishTab onSubmitListing={handlePublishListing} />}
      {activeTab === 'applicants' && (
        <EmployerApplicantsTab
          applicants={workspace.applicants}
          onDecision={handleApplicantDecision}
        />
      )}
      {(activeTab === 'shortlisted' ||
        activeTab === 'company' ||
        activeTab === 'notifications' ||
        activeTab === 'settings') && (
        <EmployerSecondaryTabs
          activeTab={activeTab}
          shortlisted={workspace.shortlisted}
          companyProfile={workspace.profile}
          notifications={workspace.notifications}
          onScheduleInterview={handleScheduleInterview}
          onSaveCompany={handleSaveCompany}
        />
      )}
    </SidebarLayout>
  );
}
