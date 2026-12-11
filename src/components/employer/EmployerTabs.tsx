import React, { useState } from 'react';
import { ActivityBarChart } from '../common/ActivityBarChart';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Modal } from '../common/Modal';
import { SkillChipsInput } from '../common/SkillChipsInput';
import { ThemeToggle } from '../common/ThemeToggle';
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
} from '../../types';

export type EmployerTabId =
  | 'overview'
  | 'internships'
  | 'publish'
  | 'applicants'
  | 'shortlisted'
  | 'company'
  | 'notifications'
  | 'settings';

export function EmployerOverviewTab({
  stats,
  weeklyActivity,
  recentApplicants,
  onNavigateTab,
}: {
  stats: EmployerStats;
  weeklyActivity: ActivityBarPoint[];
  recentApplicants: EmployerApplicant[];
  onNavigateTab: (tab: EmployerTabId) => void;
}) {
  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            Recruitment Overview
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Manage open engineering roles, pipeline stages, and applicant reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('publish')}
          className="px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change"
        >
          + Publish Internship
        </button>
      </header>

      {/* 5 Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-gutter-md">
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Active Internships
          </p>
          <p className="font-headline text-headline-md tabular-nums mt-1">
            {stats.activeInternships}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Total Applicants
          </p>
          <p className="font-headline text-headline-md tabular-nums mt-1">
            {stats.totalApplicants}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Pending Reviews
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-violet-tint dark:text-on-violet-tint mt-1">
            {stats.pendingReviews}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Shortlisted
          </p>
          <p className="font-headline text-headline-md tabular-nums mt-1">{stats.shortlisted}</p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">Selected</p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-success-tint dark:text-on-emerald-tint mt-1">
            {stats.selected}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-7 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm">Recruitment Activity (7 Days)</h2>
          <ActivityBarChart points={weeklyActivity} />
        </article>

        <article className="lg:col-span-5 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-headline text-headline-sm">Recent Applicants</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('applicants')}
              className="text-light-on-violet-tint dark:text-on-violet-tint hover:underline font-label text-label-md"
            >
              Review Queue →
            </button>
          </div>
          {recentApplicants.slice(0, 2).map((app) => (
            <div
              key={app.id}
              className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-between gap-gutter-sm"
            >
              <div>
                <p className="font-label text-label-lg">{app.candidateName}</p>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                  {app.appliedRole}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint font-label text-label-md shrink-0">
                {app.status}
              </span>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}

export function EmployerInternshipsTab({
  internships,
  onNavigateTab,
  onCloseOrDelete,
}: {
  internships: EmployerInternship[];
  onNavigateTab: (tab: EmployerTabId) => void;
  onCloseOrDelete: (internship: EmployerInternship) => void;
}) {
  const [confirmTarget, setConfirmTarget] = useState<EmployerInternship | null>(null);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            My Internships
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Manage active, draft, and closed internship listings.
          </p>
        </div>
      </header>

      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-bento-border text-light-muted dark:text-text-muted">
                <th className="p-gutter-md font-label text-label-md">Title</th>
                <th className="p-gutter-md font-label text-label-md">Status</th>
                <th className="p-gutter-md font-label text-label-md">Applicants</th>
                <th className="p-gutter-md font-label text-label-md">Deadline</th>
                <th className="p-gutter-md font-label text-label-md">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-bento-border">
              {internships.map((item) => (
                <tr key={item.id}>
                  <td className="p-gutter-md font-label text-label-lg">{item.title}</td>
                  <td className="p-gutter-md">
                    <span
                      className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                        item.status === 'Active'
                          ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                          : 'bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-gutter-md tabular-nums">{item.applicantsCount}</td>
                  <td className="p-gutter-md tabular-nums text-light-muted dark:text-text-muted">
                    {item.deadline}
                  </td>
                  <td className="p-gutter-md">
                    <div className="flex flex-wrap gap-gutter-xs">
                      {item.status === 'Active' ? (
                        <button
                          type="button"
                          onClick={() => onNavigateTab('applicants')}
                          className="px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md whitespace-nowrap"
                        >
                          View Applicants
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigateTab('publish')}
                          className="px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md whitespace-nowrap"
                        >
                          Edit
                        </button>
                      )}
                      {item.status !== 'Closed' && (
                        <button
                          type="button"
                          onClick={() => setConfirmTarget(item)}
                          className="px-3 py-1 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md whitespace-nowrap"
                        >
                          {item.status === 'Draft' ? 'Delete Draft' : 'Close'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.status === 'Draft' ? 'Delete Draft Listing' : 'Close Listing'}
        message={
          confirmTarget?.status === 'Draft'
            ? `Delete draft ${confirmTarget.title}?`
            : `Close listing ${confirmTarget?.title}?`
        }
        confirmLabel={confirmTarget?.status === 'Draft' ? 'Delete Draft' : 'Close Listing'}
        tone="danger"
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (confirmTarget) onCloseOrDelete(confirmTarget);
          setConfirmTarget(null);
        }}
      />
    </section>
  );
}



export function EmployerPublishTab({
  onSubmitListing,
}: {
  onSubmitListing: (
    payload: Omit<EmployerInternship, 'id' | 'applicantsCount' | 'status'>,
    status: ListingStatus
  ) => void;
}) {
  const [title, setTitle] = useState('AI Agent Runtime Intern');
  const [targetBranch, setTargetBranch] = useState('AI/ML');
  const [stipend, setStipend] = useState('₹70,000/mo');
  const [durationAndMode, setDurationAndMode] = useState(
    '6 Months · Hybrid (Bengaluru)'
  );
  const [openingsAndGradYear, setOpeningsAndGradYear] = useState(
    '3 Openings · 2026 / 2027'
  );

  // Generate a local YYYY-MM-DD date without timezone conversion.
  const today = new Date();
  const minDeadline = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const [deadline, setDeadline] = useState('2027-01-15');

  const [requiredSkills, setRequiredSkills] = useState<string[]>([
    'Python',
    'PyTorch',
    'FastAPI',
  ]);

  const [description, setDescription] = useState(
    'Build low-latency tool-calling pipelines, evaluate multi-step agent reliability, and collaborate with core inference researchers. Includes PPO opportunity and GPU cluster credits.'
  );

  const buildPayload = () => ({
    title: title.trim(),
    targetBranch: targetBranch.trim(),
    stipend: stipend.trim(),
    durationAndMode: durationAndMode.trim(),
    openingsAndGradYear: openingsAndGradYear.trim(),
    deadline,
    requiredSkills,
    description: description.trim(),
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();

    if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
      alert('Please select a valid application deadline.');
      return;
    }

    if (deadline < minDeadline) {
      alert('Application deadline cannot be in the past.');
      return;
    }

    onSubmitListing(buildPayload(), 'Active');
  };

  const handleSaveDraft = () => {
    onSubmitListing(buildPayload(), 'Draft');
  };

  const inputClass =
    'w-full px-gutter-md py-2.5 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md';

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-md text-light-on-lime-tint dark:text-on-lime-tint">
          Create Listing
        </p>

        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
          Publish Internship Requirement
        </h1>
      </header>

      <form
        onSubmit={handlePublish}
        className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
      >
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">Role Title</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            placeholder="e.g. AI Engineer Intern"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">Target Branch</span>
          <select
            required
            value={targetBranch}
            onChange={(e) => setTargetBranch(e.target.value)}
            className={inputClass}
          >
            <option value="Software">Software</option>
            <option value="AI/ML">AI/ML</option>
            <option value="Embedded">Embedded</option>
            <option value="Core">Core</option>
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">Stipend</span>
          <input
            type="text"
            required
            value={stipend}
            onChange={(e) => setStipend(e.target.value)}
            className={inputClass}
            placeholder="₹70,000/mo"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">
            Duration &amp; Work Mode
          </span>
          <input
            type="text"
            required
            value={durationAndMode}
            onChange={(e) => setDurationAndMode(e.target.value)}
            className={inputClass}
            placeholder="6 Months · Hybrid (Bengaluru)"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">
            Openings &amp; Graduation Year
          </span>
          <input
            type="text"
            required
            value={openingsAndGradYear}
            onChange={(e) => setOpeningsAndGradYear(e.target.value)}
            className={inputClass}
            placeholder="3 Openings · 2026 / 2027"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md">
            Application Deadline
          </span>
          <input
            type="date"
            required
            min={minDeadline}
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          <span className="text-xs text-light-muted dark:text-text-muted">
            Select the final date candidates can apply.
          </span>
        </label>

        <div className="flex flex-col gap-gutter-xs md:col-span-2">
          <span className="font-label text-label-md">Required Skills</span>
          <SkillChipsInput
            skills={requiredSkills}
            onChange={setRequiredSkills}
          />
        </div>

        <label className="flex flex-col gap-gutter-xs md:col-span-2">
          <span className="font-label text-label-md">
            Description, Responsibilities &amp; Benefits
          </span>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
            placeholder="Describe the internship, responsibilities and benefits..."
          />
        </label>

        <div className="md:col-span-2 flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-bento-border">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-gutter-lg py-2.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
          >
            Save as Draft
          </button>

          <button
            type="submit"
            className="px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg"
          >
            Publish Live
          </button>
        </div>
      </form>
    </section>
  );
}



export function EmployerApplicantsTab({
  applicants,
  onDecision,
}: {
  applicants: EmployerApplicant[];
  onDecision: (applicantId: string, decision: ApplicantQueueStatus) => void;
}) {
  const [filter, setFilter] = useState<'All' | 'New' | 'Shortlisted'>('All');
  const [inspected, setInspected] = useState<EmployerApplicant | null>(null);
  const [pendingDecision, setPendingDecision] = useState<{
    applicant: EmployerApplicant;
    decision: ApplicantQueueStatus;
  } | null>(null);

  const visible = applicants.filter((a) => filter === 'All' || a.status === filter);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
            Employer-Only Queue
          </p>
          <h1 className="font-headline text-headline-md">Applicant Review Queue</h1>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(['All', 'New', 'Shortlisted'] as const).map((tab) => {
            const active = filter === tab;
            const label = tab === 'All' ? `All (${applicants.length})` : tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-full font-label text-label-md transition duration-state-change ${
                  active
                    ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                    : 'bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted border border-light-border dark:border-bento-border'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {visible.map((app) => {
          const statusBadgeCls =
            app.status === 'Shortlisted'
              ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
              : app.status === 'Rejected'
                ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
                : 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint';

          return (
            <article
              key={app.id}
              className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md"
            >
              <header className="flex flex-wrap items-start justify-between gap-gutter-md">
                <div>
                  <h3 className="font-headline text-title-lg">{app.candidateName}</h3>
                  <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                    {app.college} · {app.branch} · Applied for {app.appliedRole}
                  </p>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  {app.verifiedCertsCount > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint font-label text-label-md tabular-nums">
                      {app.verifiedCertsCount} Verified Cert{app.verifiedCertsCount > 1 ? 's' : ''}
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full font-label text-label-md ${statusBadgeCls}`}
                  >
                    {app.status}
                  </span>
                </div>
              </header>

              <div className="flex flex-wrap gap-gutter-xs">
                {app.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted font-label text-label-md"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <footer className="pt-gutter-sm border-t border-light-border dark:border-bento-border flex flex-wrap items-center justify-between gap-gutter-md">
                <button
                  type="button"
                  onClick={() => setInspected(app)}
                  className="px-3 py-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
                >
                  Inspect Profile &amp; Resume
                </button>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setPendingDecision({ applicant: app, decision: 'Rejected' })}
                    className="px-gutter-md py-2 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDecision({ applicant: app, decision: 'Shortlisted' })}
                    className="px-gutter-md py-2 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint font-label text-label-md"
                  >
                    Accept / Shortlist
                  </button>
                </div>
              </footer>
            </article>
          );
        })}
      </div>

      {/* Inspect Candidate Modal */}
      <Modal
        open={Boolean(inspected)}
        onClose={() => setInspected(null)}
        title={inspected?.candidateName || ''}
        subtitle={
          inspected
            ? `${inspected.college} · ${inspected.branch} (${inspected.graduationYear})`
            : undefined
        }
      >
        {inspected && (
          <>
            <p className="font-body text-body-md text-light-on-card dark:text-on-bento-card">
              {inspected.projectSummary}
            </p>
            <div className="flex flex-wrap gap-gutter-xs">
              {inspected.skills.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated font-label text-label-md text-light-muted dark:text-text-muted"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-bento-border">
              <button
                type="button"
                onClick={() => setInspected(null)}
                className="px-4 py-2 rounded-full bg-light-elevated dark:bg-bento-elevated font-label text-label-md"
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDecision)}
        title="Confirm Candidate Decision"
        message={
          pendingDecision
            ? `Confirm marking ${pendingDecision.applicant.candidateName} as ${pendingDecision.decision}?`
            : ''
        }
        confirmLabel={`Mark ${pendingDecision?.decision || ''}`}
        tone={pendingDecision?.decision === 'Rejected' ? 'danger' : 'primary'}
        onCancel={() => setPendingDecision(null)}
        onConfirm={() => {
          if (pendingDecision) {
            onDecision(pendingDecision.applicant.id, pendingDecision.decision);
          }
          setPendingDecision(null);
        }}
      />
    </section>
  );
}

export function EmployerSecondaryTabs({
  activeTab,
  shortlisted,
  companyProfile,
  notifications,
  onScheduleInterview,
  onSaveCompany,
}: {
  activeTab: 'shortlisted' | 'company' | 'notifications' | 'settings';
  shortlisted: ShortlistedCandidate[];
  companyProfile: EmployerProfile;
  notifications: EmployerNotification[];
  onScheduleInterview: (id: string) => void;
  onSaveCompany: (next: EmployerProfile) => void;
}) {
  const [draftCompany, setDraftCompany] = useState<EmployerProfile>(companyProfile);

  if (activeTab === 'shortlisted') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Shortlisted Candidates</h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Candidates advancing to technical interviews.
          </p>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-sm">
          {shortlisted.map((item) => (
            <div
              key={item.id}
              className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div>
                <p className="font-label text-label-lg">
                  {item.candidateName} · {item.roleTitle}
                </p>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                  Shortlisted {item.shortlistedDate} · Interview Stage: {item.interviewStage}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onScheduleInterview(item.id)}
                className={`px-gutter-md py-2 rounded-full font-label text-label-md ${
                  item.interviewScheduled
                    ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                    : 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                }`}
              >
                {item.interviewScheduled ? 'Invite Sent ✓' : 'Schedule Interview'}
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (activeTab === 'company') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg">Company Profile</h1>
            <p className="font-body text-body-md text-light-muted dark:text-text-muted">
              Verified Employer status is granted only after administrator review.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="px-3 py-1.5 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint font-label text-label-md">
              Verified Employer ✓
            </span>
            <button
              type="button"
              onClick={() => onSaveCompany(draftCompany)}
              className="px-gutter-md py-1.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-md"
            >
              Save Profile
            </button>
          </div>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Company Name</span>
            <input
              type="text"
              value={draftCompany.companyName}
              onChange={(e) => setDraftCompany({ ...draftCompany, companyName: e.target.value })}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Website</span>
            <input
              type="url"
              value={draftCompany.website}
              onChange={(e) => setDraftCompany({ ...draftCompany, website: e.target.value })}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Industry &amp; Size</span>
            <input
              type="text"
              value={`${draftCompany.industry} · ${draftCompany.companySize}`}
              onChange={(e) => setDraftCompany({ ...draftCompany, industry: e.target.value })}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Location</span>
            <input
              type="text"
              value={draftCompany.location}
              onChange={(e) => setDraftCompany({ ...draftCompany, location: e.target.value })}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border"
            />
          </label>
        </div>
      </section>
    );
  }

  if (activeTab === 'notifications') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Notifications</h1>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-sm">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border"
            >
              <p className="font-label text-label-lg">{n.title}</p>
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                {n.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg">Employer Settings</h1>
      </header>
      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex items-center justify-between gap-gutter-md">
        <div>
          <p className="font-headline text-title-md">Appearance</p>
          <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
            Switch between Dark Mode and Light Mode
          </p>
        </div>
        <ThemeToggle variant="button" />
      </div>
    </section>
  );
}
