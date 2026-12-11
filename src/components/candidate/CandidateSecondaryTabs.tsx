import { useState } from 'react';
import { Upload } from 'lucide-react';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Modal } from '../common/Modal';
import { ThemeToggle } from '../common/ThemeToggle';
import {
  CandidateApplication,
  CandidateProfile,
  Certificate,
  ResumeData,
} from '../../types';

export function CandidateApplicationsTab({
  applications,
}: {
  applications: CandidateApplication[];
}) {
  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
          My Applications
        </h1>
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Track every submission across Applied, Under Review, Shortlisted, Interview, and Selected
          stages.
        </p>
      </header>

      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-bento-border text-light-muted dark:text-text-muted">
                <th className="p-gutter-md font-label text-label-md">Company</th>
                <th className="p-gutter-md font-label text-label-md">Internship Title</th>
                <th className="p-gutter-md font-label text-label-md">Applied Date</th>
                <th className="p-gutter-md font-label text-label-md">Current Status</th>
                <th className="p-gutter-md font-label text-label-md">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-bento-border">
              {applications.map((app) => {
                const statusCls =
                  app.status === 'Shortlisted' || app.status === 'Selected'
                    ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                    : app.status === 'Interview' || app.status === 'Applied'
                      ? 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint'
                      : 'bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted';

                return (
                  <tr key={app.id}>
                    <td className="p-gutter-md font-label text-label-lg">{app.company}</td>
                    <td className="p-gutter-md font-body text-body-md">{app.internshipTitle}</td>
                    <td className="p-gutter-md font-body text-body-sm tabular-nums text-light-muted dark:text-text-muted">
                      {app.appliedDate}
                    </td>
                    <td className="p-gutter-md">
                      <span
                        className={`px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap ${statusCls}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="p-gutter-md font-body text-body-sm text-light-muted dark:text-text-muted">
                      {app.lastUpdated}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function CandidateCertificatesTab({
  certificates,
  onUploadCertificate,
  onToast,
}: {
  certificates: Certificate[];
  onUploadCertificate: (title: string, issuer: string, platform: string) => void;
  onToast: (message: string) => void;
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [platform, setPlatform] = useState('Coursera');

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            My Certificates
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Upload credentials (PDF, PNG, JPG). Uploaded files undergo issuer &amp; ID verification
            before receiving Verified status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 transition duration-state-change"
        >
          <Upload className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Upload Certificate</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {certificates.map((cert) => (
          <article
            key={cert.id}
            className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex items-start justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-md text-light-muted dark:text-text-muted">
                  {cert.issuer} · {cert.platform}
                </p>
                <h2 className="font-headline text-title-lg text-light-on-card dark:text-on-bento-card">
                  {cert.title}
                </h2>
              </div>
              <span
                className={`font-label text-label-md px-3 py-1 rounded-full whitespace-nowrap shrink-0 ${
                  cert.status === 'Verified'
                    ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                    : 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint'
                }`}
              >
                {cert.status}
              </span>
            </header>
            <p className="font-body text-body-sm text-light-muted dark:text-text-muted tabular-nums">
              ID: {cert.credentialId} · {cert.dateLabel} · {cert.verificationNote}
            </p>
            <div className="flex gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-bento-border">
              {cert.status === 'Verified' ? (
                <>
                  <button
                    type="button"
                    onClick={() => onToast('Verification report downloaded')}
                    className="px-3 py-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
                  >
                    Download Report
                  </button>
                  <button
                    type="button"
                    onClick={() => onToast('Shareable verification link copied')}
                    className="px-3 py-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
                  >
                    Share Link
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onToast('Certificate preview opened')}
                  className="px-3 py-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
                >
                  Preview File
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Certificate Credential"
        subtitle="Uploaded certificates enter Review Required status until issuer verification completes."
      >
        <div className="flex flex-col gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Course / Certificate Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems Specialization"
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Issuing Institution</span>
            <input
              type="text"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="e.g. Stanford Online"
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Platform</span>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
            >
              <option>Coursera</option>
              <option>NPTEL</option>
              <option>edX</option>
              <option>freeCodeCamp</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              onUploadCertificate(
                title || 'Distributed Systems Specialization',
                issuer || 'Stanford Online',
                platform
              );
              setTitle('');
              setIssuer('');
              setUploadOpen(false);
            }}
            className="mt-2 w-full py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg"
          >
            Submit for Verification
          </button>
        </div>
      </Modal>
    </section>
  );
}

export function CandidateResumeTab({
  resume,
  onChange,
  onToast,
}: {
  resume: ResumeData;
  onChange: (next: ResumeData) => void;
  onToast: (message: string) => void;
}) {
  const applyAiSuggestion = () => {
    onChange({
      ...resume,
      summary:
        'Computer Science & AI undergraduate at IIT Bombay specializing in continuous-batching LLM inference, CUDA kernel profiling, and low-latency FastAPI microservices.',
    });
    onToast('AI summary suggestion applied');
  };

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            Resume Builder
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Live engineering resume preview with AI bullet suggestions and PDF export.
          </p>
        </div>
        <div className="flex gap-gutter-sm">
          <button
            type="button"
            onClick={applyAiSuggestion}
            className="px-gutter-md py-2 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint font-label text-label-md"
          >
            AI Suggest
          </button>
          <button
            type="button"
            onClick={() => onToast('Resume saved & PDF ready')}
            className="px-gutter-lg py-2 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg"
          >
            Download PDF
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <div className="lg:col-span-5 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Professional Summary</span>
            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => onChange({ ...resume, summary: e.target.value })}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Key Project</span>
            <input
              type="text"
              value={resume.keyProject}
              onChange={(e) => onChange({ ...resume, keyProject: e.target.value })}
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Template</span>
            <select
              value={resume.template}
              onChange={(e) =>
                onChange({
                  ...resume,
                  template: e.target.value as ResumeData['template'],
                })
              }
              className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
            >
              <option>Engineering Minimal (ATS)</option>
              <option>Technical Two-Column</option>
            </select>
          </label>
        </div>

        <div className="lg:col-span-7 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col gap-gutter-md">
          <div className="border-b border-light-border dark:border-bento-border pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-card dark:text-on-bento-card">
              {resume.fullName}
            </h2>
            <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
              {resume.email} · {resume.university} · {resume.degreeLine}
            </p>
          </div>
          <div>
            <h3 className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
              Summary
            </h3>
            <p className="font-body text-body-md mt-1">{resume.summary}</p>
          </div>
          <div>
            <h3 className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
              Featured Project
            </h3>
            <p className="font-body text-body-md mt-1">{resume.keyProject}</p>
          </div>
          <div>
            <h3 className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
              Technical Skills
            </h3>
            <p className="font-body text-body-md mt-1">{resume.skillsLine}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CandidateProfileTab({
  profile,
  onSave,
}: {
  profile: CandidateProfile;
  onSave: (next: CandidateProfile) => void;
}) {
  const [draft, setDraft] = useState<CandidateProfile>(profile);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            My Profile
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            {draft.profileCompletion}% complete · Used for 1-Click Apply submissions
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg"
        >
          Save Changes
        </button>
      </header>

      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Full Name</span>
          <input
            type="text"
            value={draft.fullName}
            onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">University</span>
          <input
            type="text"
            value={draft.college}
            onChange={(e) => setDraft({ ...draft, college: e.target.value })}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">LinkedIn URL</span>
          <input
            type="url"
            value={draft.linkedinUrl}
            onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">GitHub URL</span>
          <input
            type="url"
            value={draft.githubUrl}
            onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-body-md"
          />
        </label>
      </div>
    </section>
  );
}

export function CandidateSettingsTab({ onDeleteConfirm }: { onDeleteConfirm: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
          Settings
        </h1>
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Manage account security, theme preference, and privacy controls.
        </p>
      </header>
      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between py-2 border-b border-light-border dark:border-bento-border gap-gutter-md">
          <div>
            <p className="font-headline text-title-md">Appearance</p>
            <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
              Switch between Dark Mode (default) and Light Mode
            </p>
          </div>
          <ThemeToggle variant="button" />
        </div>
        <div className="flex items-center justify-between py-2 gap-gutter-md">
          <div>
            <p className="font-headline text-title-md text-light-on-error-tint dark:text-on-crimson-tint">
              Delete Account
            </p>
            <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
              Permanently remove your CareerSync candidate profile
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="px-4 py-2 rounded-full bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint font-label text-label-md whitespace-nowrap"
          >
            Delete Account
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Candidate Account"
        message="Are you sure you want to permanently delete your CareerSync account?"
        confirmLabel="Delete Account"
        tone="danger"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onDeleteConfirm();
        }}
      />
    </section>
  );
}
