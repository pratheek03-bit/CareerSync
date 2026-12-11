import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Briefcase,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Route as RouteIcon,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { CandidateCoursesTab } from '../components/candidate/CandidateCoursesTab';
import { CandidateInternshipsTab } from '../components/candidate/CandidateInternshipsTab';
import {
  CandidateOverviewTab,
  CandidateTabId,
} from '../components/candidate/CandidateOverviewTab';
import { CandidateRoadmapTab } from '../components/candidate/CandidateRoadmapTab';
import {
  CandidateApplicationsTab,
  CandidateCertificatesTab,
  CandidateProfileTab,
  CandidateResumeTab,
  CandidateSettingsTab,
} from '../components/candidate/CandidateSecondaryTabs';
import { SidebarLayout, SidebarNavItem } from '../components/common/SidebarLayout';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { candidateService, CandidateWorkspacePayload } from '../services/candidateService';
import { CandidateProfile, Course, Internship } from '../types';

const NAV_ITEMS: SidebarNavItem<CandidateTabId>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'AI Courses', icon: Sparkles },
  { id: 'roadmap', label: 'AI Roadmap', icon: RouteIcon },
  { id: 'internships', label: 'Internships', icon: Briefcase },
  { id: 'applications', label: 'My Applications', icon: ClipboardList },
  { id: 'certificates', label: 'My Certificates', icon: Award },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const VALID_TABS = new Set<CandidateTabId>(NAV_ITEMS.map((i) => i.id));

export function CandidateDashboardPage() {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();

  const activeTab: CandidateTabId =
    tab && VALID_TABS.has(tab as CandidateTabId) ? (tab as CandidateTabId) : 'overview';

  const [workspace, setWorkspace] = useState<CandidateWorkspacePayload | null>(null);

  useEffect(() => {
    candidateService.getWorkspace().then(setWorkspace);
  }, []);

  const handleSelectTab = (nextTab: CandidateTabId) => {
    if (nextTab === 'overview') {
      navigate('/candidate/dashboard');
    } else {
      navigate(`/candidate/${nextTab}`);
    }
  };

  if (!workspace) {
    return (
      <div className="min-h-screen bg-light-surface dark:bg-obsidian flex items-center justify-center">
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Loading Candidate Portal...
        </p>
      </div>
    );
  }

  const handleApplyInternship = async (internship: Internship) => {
    if (internship.applied) return;
    const newApp = await candidateService.submitApplication(internship);
    setWorkspace((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        internships: prev.internships.map((item) =>
          item.id === internship.id ? { ...item, applied: true } : item
        ),
        applications: [newApp, ...prev.applications],
        stats: {
          ...prev.stats,
          totalApplications: prev.stats.totalApplications + 1,
          underReview: prev.stats.underReview + 1,
        },
      };
    });
    showToast(`Application submitted to ${internship.company}`);
  };

  const handleToggleRoadmapTask = (phaseId: string, taskId: string) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        roadmapPhases: prev.roadmapPhases.map((phase) =>
          phase.id === phaseId
            ? {
                ...phase,
                tasks: phase.tasks.map((t) =>
                  t.id === taskId ? { ...t, completed: !t.completed } : t
                ),
              }
            : phase
        ),
      };
    });
  };

  const handleRegenerateRoadmap = (
    targetRole: string,
    _skills: string,
    timeline: string
  ) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: { ...prev.profile, targetRole },
        roadmapPhases: prev.roadmapPhases.map((phase, index) =>
          index === 0
            ? { ...phase, phaseLabel: `Current Phase · ${timeline} Plan` }
            : phase
        ),
      };
    });
    showToast('AI Roadmap regenerated for your target role');
  };

  const handleUploadCertificate = async (title: string, issuer: string, platform: string) => {
    const newCert = await candidateService.uploadCertificate(title, issuer, platform);
    setWorkspace((prev) =>
      prev ? { ...prev, certificates: [newCert, ...prev.certificates] } : prev
    );
    showToast('Certificate uploaded with status: Review Required');
  };

  const handleSaveProfile = async (nextProfile: CandidateProfile) => {
    const saved = await candidateService.saveProfile(nextProfile);
    setWorkspace((prev) => (prev ? { ...prev, profile: saved } : prev));
    showToast('Profile saved');
  };

  const handleOpenCourse = (course: Course) => {
    showToast(`Opened ${course.title} (${course.provider})`);
  };

  const recommendedInternship =
    workspace.internships.find((i) => !i.applied) || workspace.internships[0];
  const recommendedCourse =
    workspace.courses.find((c) => c.skillGapTag) || workspace.courses[1];

  return (
    <SidebarLayout
      navAriaLabel="Candidate workspace"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      bottomSlot={
        <div className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-full bg-light-violet-tint dark:bg-violet-tint border border-light-violet/30 dark:border-hyper-violet/40 text-light-on-violet-tint dark:text-on-violet-tint flex items-center justify-center font-headline text-label-lg shrink-0">
              {workspace.profile.initials}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-lg text-light-on-card dark:text-on-bento-card truncate">
                {workspace.profile.fullName}
              </p>
              <p className="font-body text-body-sm text-light-muted dark:text-text-subtle truncate">
                CS &amp; AI · {workspace.profile.graduationYear}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center justify-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint border border-light-success/30 dark:border-emerald-state/40">
            <BadgeCheck className="w-[15px] h-[15px] shrink-0" aria-hidden="true" />
            <span className="font-label text-label-md whitespace-nowrap">
              1-Click Apply Ready
            </span>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              showToast('Signed out successfully');
              navigate('/auth', { replace: true });
            }}
            className="w-full inline-flex items-center justify-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card font-label text-label-md transition duration-state-change"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      }
    >
      {activeTab === 'overview' && (
        <CandidateOverviewTab
          profile={workspace.profile}
          stats={workspace.stats}
          weeklyActivity={workspace.weeklyActivity}
          activityFeed={workspace.activityFeed}
          recommendedInternship={recommendedInternship}
          recommendedCourse={recommendedCourse}
          onNavigateTab={handleSelectTab}
          onOneClickApply={handleApplyInternship}
        />
      )}
      {activeTab === 'courses' && (
        <CandidateCoursesTab courses={workspace.courses} onOpenCourse={handleOpenCourse} />
      )}
      {activeTab === 'roadmap' && (
        <CandidateRoadmapTab
          phases={workspace.roadmapPhases}
          onToggleTask={handleToggleRoadmapTask}
          onRegenerate={handleRegenerateRoadmap}
        />
      )}
      {activeTab === 'internships' && (
        <CandidateInternshipsTab
          internships={workspace.internships}
          onApply={handleApplyInternship}
        />
      )}
      {activeTab === 'applications' && (
        <CandidateApplicationsTab applications={workspace.applications} />
      )}
      {activeTab === 'certificates' && (
        <CandidateCertificatesTab
          certificates={workspace.certificates}
          onUploadCertificate={handleUploadCertificate}
          onToast={(msg) => showToast(msg)}
        />
      )}
      {activeTab === 'resume' && (
        <CandidateResumeTab
          resume={workspace.resume}
          onChange={(nextResume) =>
            setWorkspace((prev) => (prev ? { ...prev, resume: nextResume } : prev))
          }
          onToast={(msg) => showToast(msg)}
        />
      )}
      {activeTab === 'profile' && (
        <CandidateProfileTab profile={workspace.profile} onSave={handleSaveProfile} />
      )}
      {activeTab === 'settings' && (
        <CandidateSettingsTab
          onDeleteConfirm={() => showToast('Account deletion request scheduled')}
        />
      )}
    </SidebarLayout>
  );
}
