import { useState } from 'react';
import { ActivityBarChart } from '../common/ActivityBarChart';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { ThemeToggle } from '../common/ThemeToggle';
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
  VerificationStatus,
} from '../../types';

export type AdminTabId =
  | 'overview'
  | 'candidates'
  | 'employers'
  | 'verification'
  | 'moderation'
  | 'certificates'
  | 'reports'
  | 'audit'
  | 'settings';

export function AdminOverviewTab({
  stats,
  platformActivity,
  onNavigateTab,
}: {
  stats: AdminStats;
  platformActivity: ActivityBarPoint[];
  onNavigateTab: (tab: AdminTabId) => void;
}) {
  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg">Platform Administration Overview</h1>
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Monitor platform health, employer verification queues, moderation, and certificate
          disputes.
        </p>
      </header>

      {/* 8 Platform Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Registered Candidates
          </p>
          <p className="font-headline text-headline-md tabular-nums mt-1">
            {stats.registeredCandidates.toLocaleString()}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Total Employers
          </p>
          <p className="font-headline text-headline-md tabular-nums mt-1">
            {stats.totalEmployers.toLocaleString()}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Verified Employers
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-success-tint dark:text-on-emerald-tint mt-1">
            {stats.verifiedEmployers.toLocaleString()}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Pending Verifications
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-violet-tint dark:text-on-violet-tint mt-1">
            {stats.pendingVerifications}
          </p>
        </div>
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
            Total Applications
          </p>
          <p className="font-headline text-headline-md tabular-nums mt-1">
            {stats.totalApplications.toLocaleString()}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Reported Listings
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-error-tint dark:text-on-crimson-tint mt-1">
            {stats.reportedListings}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Cert Disputes
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-violet-tint dark:text-on-violet-tint mt-1">
            {stats.certDisputes}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-7 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm">
            Platform Activity &amp; Registration Trends
          </h2>
          <ActivityBarChart points={platformActivity} />
        </article>

        <article className="lg:col-span-5 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-sm">Pending Approvals &amp; Reports</h2>
          <div className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-between gap-gutter-sm">
            <div>
              <p className="font-label text-label-lg">PixelCraft Robotics</p>
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                Employer Verification
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('verification')}
              className="px-3 py-1 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-md shrink-0"
            >
              Review
            </button>
          </div>
          <div className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-between gap-gutter-sm">
            <div>
              <p className="font-label text-label-lg">Unpaid &quot;AI Training&quot; Listing</p>
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                Flagged by 3 students
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('moderation')}
              className="px-3 py-1 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md shrink-0"
            >
              Inspect
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}

export function AdminDirectoryAndQueues({
  activeTab,
  candidates,
  employers,
  verificationRequests,
  moderationReports,
  certificateDisputes,
  analytics,
  auditLogs,
  onToggleCandidateStatus,
  onToggleEmployerStatus,
  onVerificationDecision,
  onModerationDecision,
  onCertificateDecision,
}: {
  activeTab: Exclude<AdminTabId, 'overview'>;
  candidates: AdminCandidateRecord[];
  employers: AdminEmployerRecord[];
  verificationRequests: VerificationRequest[];
  moderationReports: ModerationReport[];
  certificateDisputes: CertificateDispute[];
  analytics: AdminAnalytics;
  auditLogs: AuditLogEntry[];
  onToggleCandidateStatus: (id: string) => void;
  onToggleEmployerStatus: (id: string) => void;
  onVerificationDecision: (id: string, status: VerificationStatus, actionName: string) => void;
  onModerationDecision: (id: string, status: 'Removed' | 'Approved') => void;
  onCertificateDecision: (id: string, outcome: 'Verified' | 'Invalid', note: string) => void;
}) {
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    tone: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);
  const [evidenceNote, setEvidenceNote] = useState('');
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  if (activeTab === 'candidates') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Candidate Directory</h1>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-sm">
          {candidates.map((cand) => (
            <div
              key={cand.id}
              className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div>
                <p className="font-label text-label-lg">
                  {cand.fullName} · {cand.college} ({cand.graduationYear})
                </p>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted tabular-nums">
                  Status: {cand.status} · {cand.reportsCount} Reports
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: cand.status === 'Active' ? 'Suspend Candidate' : 'Restore Candidate',
                    message:
                      cand.status === 'Active'
                        ? `Suspend candidate ${cand.fullName}?`
                        : `Restore candidate ${cand.fullName}?`,
                    tone: cand.status === 'Active' ? 'danger' : 'primary',
                    onConfirm: () => onToggleCandidateStatus(cand.id),
                  })
                }
                className={`px-3 py-1.5 rounded-full font-label text-label-md ${
                  cand.status === 'Active'
                    ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
                    : 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                }`}
              >
                {cand.status === 'Active' ? 'Suspend Account' : 'Restore Account'}
              </button>
            </div>
          ))}
        </div>
        <ConfirmDialog
          open={Boolean(confirmState)}
          title={confirmState?.title || ''}
          message={confirmState?.message || ''}
          tone={confirmState?.tone || 'primary'}
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            confirmState?.onConfirm();
            setConfirmState(null);
          }}
        />
      </section>
    );
  }

  if (activeTab === 'employers') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Registered Employers</h1>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-sm">
          {employers.map((emp) => (
            <div
              key={emp.id}
              className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div>
                <p className="font-label text-label-lg">
                  {emp.companyName} · {emp.domain}
                </p>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted tabular-nums">
                  {emp.verified ? 'Verified Employer' : 'Pending Verification'} ·{' '}
                  {emp.activeInternships} Active Internships · {emp.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title:
                      emp.status === 'Active' ? 'Deactivate Employer' : 'Reactivate Employer',
                    message:
                      emp.status === 'Active'
                        ? `Deactivate employer ${emp.companyName}?`
                        : `Reactivate employer ${emp.companyName}?`,
                    tone: emp.status === 'Active' ? 'danger' : 'primary',
                    onConfirm: () => onToggleEmployerStatus(emp.id),
                  })
                }
                className={`px-3 py-1.5 rounded-full font-label text-label-md ${
                  emp.status === 'Active'
                    ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
                    : 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                }`}
              >
                {emp.status === 'Active' ? 'Deactivate' : 'Reactivate'}
              </button>
            </div>
          ))}
        </div>
        <ConfirmDialog
          open={Boolean(confirmState)}
          title={confirmState?.title || ''}
          message={confirmState?.message || ''}
          tone={confirmState?.tone || 'primary'}
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            confirmState?.onConfirm();
            setConfirmState(null);
          }}
        />
      </section>
    );
  }

  if (activeTab === 'verification') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Employer Verification Queue</h1>
        </header>
        {verificationRequests.map((req) => (
          <article
            key={req.id}
            className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-title-lg">{req.companyName}</h2>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                  {req.email} · {req.website} · Submitted {req.submittedDate}
                </p>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted mt-1">
                  Documents: {req.documents}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-label text-label-md shrink-0 ${
                  req.status === 'Approved'
                    ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                    : req.status === 'Rejected'
                      ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
                      : 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint'
                }`}
              >
                {req.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-bento-border">
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: 'Approve Employer Verification',
                    message: `Approve ${req.companyName} as Verified Employer?`,
                    tone: 'primary',
                    onConfirm: () =>
                      onVerificationDecision(req.id, 'Approved', 'EMPLOYER_VERIFIED'),
                  })
                }
                className="px-gutter-md py-2 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint font-label text-label-md"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: 'Request Additional Documents',
                    message: `Request additional verification documents from ${req.companyName}?`,
                    tone: 'primary',
                    onConfirm: () =>
                      onVerificationDecision(
                        req.id,
                        'Additional Info Requested',
                        'EMPLOYER_INFO_REQUESTED'
                      ),
                  })
                }
                className="px-gutter-md py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
              >
                Request Additional Info
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: 'Reject Employer Verification',
                    message: `Reject ${req.companyName} verification?`,
                    tone: 'danger',
                    onConfirm: () =>
                      onVerificationDecision(req.id, 'Rejected', 'EMPLOYER_REJECTED'),
                  })
                }
                className="px-gutter-md py-2 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md"
              >
                Reject
              </button>
            </div>
          </article>
        ))}
        <ConfirmDialog
          open={Boolean(confirmState)}
          title={confirmState?.title || ''}
          message={confirmState?.message || ''}
          tone={confirmState?.tone || 'primary'}
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            confirmState?.onConfirm();
            setConfirmState(null);
          }}
        />
      </section>
    );
  }

  if (activeTab === 'moderation') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Internship Moderation</h1>
        </header>
        {moderationReports.map((rep) => (
          <article
            key={rep.id}
            className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-title-lg">{rep.internshipTitle}</h2>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                  Posted by {rep.employerName} · Reason: {rep.reason}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-label text-label-md shrink-0 ${
                  rep.status === 'Approved'
                    ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                    : 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
                }`}
              >
                {rep.status === 'Flagged' ? `${rep.reportsCount} Reports` : rep.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: 'Remove Reported Listing',
                    message: 'Remove reported listing?',
                    tone: 'danger',
                    onConfirm: () => onModerationDecision(rep.id, 'Removed'),
                  })
                }
                className="px-gutter-md py-2 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md"
              >
                Remove Listing
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: 'Approve Listing',
                    message: 'Approve listing and dismiss reports?',
                    tone: 'primary',
                    onConfirm: () => onModerationDecision(rep.id, 'Approved'),
                  })
                }
                className="px-gutter-md py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
              >
                Approve Listing
              </button>
            </div>
          </article>
        ))}
        <ConfirmDialog
          open={Boolean(confirmState)}
          title={confirmState?.title || ''}
          message={confirmState?.message || ''}
          tone={confirmState?.tone || 'primary'}
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            confirmState?.onConfirm();
            setConfirmState(null);
          }}
        />
      </section>
    );
  }

  if (activeTab === 'certificates') {
    const handleCertSubmit = (disputeId: string, outcome: 'Verified' | 'Invalid') => {
      if (!evidenceNote.trim()) {
        setEvidenceError(
          'Please record investigation evidence before submitting a verification outcome.'
        );
        return;
      }
      setEvidenceError(null);
      onCertificateDecision(disputeId, outcome, evidenceNote.trim());
    };

    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Certificate Verification &amp; Disputes</h1>
        </header>
        {certificateDisputes.map((dispute) => (
          <article
            key={dispute.id}
            className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-title-lg">
                  {dispute.caseNumber} · {dispute.courseTitle}
                </h2>
                <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                  Candidate: {dispute.candidateName} · Issuer: {dispute.issuer} · ID:{' '}
                  {dispute.credentialId}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-label text-label-md shrink-0 ${
                  dispute.status === 'Verified'
                    ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                    : dispute.status === 'Invalid'
                      ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
                      : 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint'
                }`}
              >
                {dispute.status}
              </span>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">
                Investigation Evidence &amp; Decision Note (Required)
              </span>
              <input
                type="text"
                value={evidenceNote}
                onChange={(e) => {
                  setEvidenceNote(e.target.value);
                  if (evidenceError) setEvidenceError(null);
                }}
                placeholder="Record issuer registry check, QR hash match, or discrepancy details..."
                className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
              />
              {evidenceError && (
                <span className="font-body text-body-sm text-light-on-error-tint dark:text-on-crimson-tint">
                  {evidenceError}
                </span>
              )}
            </label>

            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleCertSubmit(dispute.id, 'Verified')}
                className="px-gutter-md py-2 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint font-label text-label-md"
              >
                Record Verified Outcome
              </button>
              <button
                type="button"
                onClick={() => handleCertSubmit(dispute.id, 'Invalid')}
                className="px-gutter-md py-2 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md"
              >
                Mark Invalid
              </button>
            </div>
          </article>
        ))}
      </section>
    );
  }

  if (activeTab === 'reports') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Reports &amp; Analytics</h1>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div>
            <p className="font-label text-label-md text-light-muted dark:text-text-muted">
              Verification Approval Rate
            </p>
            <p className="font-headline text-headline-md tabular-nums mt-1">
              {analytics.verificationApprovalRate}
            </p>
          </div>
          <div>
            <p className="font-label text-label-md text-light-muted dark:text-text-muted">
              Avg. Moderation SLA
            </p>
            <p className="font-headline text-headline-md tabular-nums mt-1">
              {analytics.avgModerationSla}
            </p>
          </div>
          <div>
            <p className="font-label text-label-md text-light-muted dark:text-text-muted">
              Monthly Active Students
            </p>
            <p className="font-headline text-headline-md tabular-nums mt-1">
              {analytics.monthlyActiveStudents.toLocaleString()}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (activeTab === 'audit') {
    return (
      <section className="flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg">Audit Logs</h1>
        </header>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-bento-border text-light-muted dark:text-text-muted">
                  <th className="p-gutter-md font-label text-label-md">Action</th>
                  <th className="p-gutter-md font-label text-label-md">Admin</th>
                  <th className="p-gutter-md font-label text-label-md">Target</th>
                  <th className="p-gutter-md font-label text-label-md">Timestamp</th>
                  <th className="p-gutter-md font-label text-label-md">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-bento-border">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-gutter-md font-label text-label-md">{log.action}</td>
                    <td className="p-gutter-md">{log.adminEmail}</td>
                    <td className="p-gutter-md">{log.target}</td>
                    <td className="p-gutter-md tabular-nums text-light-muted dark:text-text-muted">
                      {log.timestamp}
                    </td>
                    <td className="p-gutter-md">{log.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg">Admin Settings</h1>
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
