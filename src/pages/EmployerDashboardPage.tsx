
import { useCallback, useEffect, useState } from 'react';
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
import {
  employerService,
  EmployerWorkspacePayload,
} from '../services/employerService';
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

const VALID_TABS = new Set<EmployerTabId>(NAV_ITEMS.map((item) => item.id));

export function EmployerDashboardPage() {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();

  const activeTab: EmployerTabId =
    tab && VALID_TABS.has(tab as EmployerTabId)
      ? (tab as EmployerTabId)
      : 'overview';

  const [workspace, setWorkspace] =
    useState<EmployerWorkspacePayload | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const data = await employerService.getWorkspace();
      setWorkspace(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load employer workspace.';

      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleSelectTab = (nextTab: EmployerTabId) => {
    if (nextTab === 'overview') {
      navigate('/employer/dashboard');
    } else {
      navigate(`/employer/${nextTab}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex items-center justify-center">
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Loading Employer Hub...
        </p>
      </div>
    );
  }

  if (loadError || !workspace) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex flex-col items-center justify-center gap-4 px-6">
        <p className="font-body text-body-md text-light-muted dark:text-text-muted text-center">
          {loadError || 'Unable to load employer workspace.'}
        </p>

        <button
          type="button"
          onClick={() => void loadWorkspace()}
          className="px-5 py-2 rounded-full bg-lime-400 text-black font-label text-label-md hover:opacity-90 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  const handleCloseOrDelete = async (target: EmployerInternship) => {
    try {
      if (target.status === 'Draft') {
        await employerService.deleteDraft(target.id);
        showToast('Draft deleted');
      } else {
        await employerService.closeInternship(target.id);
        showToast('Internship listing closed');
      }

      await loadWorkspace();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Unable to update internship.'
      );
    }
  };

  const handlePublishListing = async (
    payload: Omit<EmployerInternship, 'id' | 'applicantsCount' | 'status'>,
    status: ListingStatus
  ) => {
    try {
      await employerService.publishInternship(payload, status);

      showToast(
        status === 'Active'
          ? 'Internship published successfully'
          : 'Listing saved as draft'
      );

      await loadWorkspace();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Unable to publish internship.'
      );
    }
  };

  const handleApplicantDecision = async (
    applicantId: string,
    decision: ApplicantQueueStatus
  ) => {
    try {
      await employerService.updateApplicantDecision(applicantId, decision);

      showToast(`Candidate marked as ${decision}`);

      await loadWorkspace();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Unable to update applicant status.'
      );
    }
  };

  const handleScheduleInterview = (_shortlistId: string) => {
    showToast('Interview scheduling is not connected yet.');
  };

  const handleSaveCompany = async (nextCompany: EmployerProfile) => {
    try {
      const saved = await employerService.saveCompanyProfile(nextCompany);

      setWorkspace((prev) =>
        prev ? { ...prev, profile: saved } : prev
      );

      showToast('Company profile saved');
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Unable to save company profile.'
      );
    }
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

          <span
            className={`inline-flex items-center gap-1 self-start mt-1 px-2.5 py-1 rounded-full font-label text-label-md ${
              workspace.profile.verified
                ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                : 'bg-light-card dark:bg-bento-card text-light-muted dark:text-text-muted border border-light-border dark:border-bento-border'
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {workspace.profile.verified
                ? 'Verified Employer'
                : 'Verification Pending'}
            </span>
          </span>

          <button
            type="button"
            onClick={async () => {
              const result = await logout();

              if (result.ok) {
                showToast('Signed out successfully');
                navigate('/auth', { replace: true });
              } else {
                showToast(result.error || 'Unable to sign out.');
              }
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

      {activeTab === 'publish' && (
        <EmployerPublishTab onSubmitListing={handlePublishListing} />
      )}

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
