import { useState } from 'react';
import {
  Upload,
  ImagePlus,
  ScanQrCode,
  BadgeCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import jsQR from 'jsqr';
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
  onToast,
}: {
  onToast: (message: string) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [qrResult, setQrResult] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');
    setQrResult(null);
    setPreview(null);

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Please upload a JPG or PNG image.');
      event.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be smaller than 10 MB.');
      event.target.value = '';
      return;
    }

    setIsScanning(true);

    const imageUrl = URL.createObjectURL(file);
    setPreview(imageUrl);

    try {
      const image = await createImageBitmap(file);

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Unable to process this image.');
      }

      canvas.width = image.width;
      canvas.height = image.height;

      context.drawImage(image, 0, 0);

      const imageData = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );

      const code = jsQR(
        imageData.data,
        imageData.width,
        imageData.height,
        { inversionAttempts: 'attemptBoth' }
      );

      image.close();

      if (!code) {
        setError('No QR code detected. Upload a clearer certificate image.');
        return;
      }

      setQrResult(code.data);
      onToast('QR code detected successfully.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to scan this certificate.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const resetUpload = () => {
    if (preview) URL.revokeObjectURL(preview);

    setPreview(null);
    setQrResult(null);
    setError('');
  };

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
          Certificate Verification
        </h1>
        <p className="font-body text-body-md text-light-muted dark:text-text-muted">
          Upload your certificate image to scan its QR code and verify its credentials.
        </p>
      </header>

      <div className="max-w-2xl w-full mx-auto bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl flex flex-col items-center gap-gutter-lg">
        {!preview ? (
          <label className="w-full min-h-64 border-2 border-dashed border-light-border dark:border-bento-border rounded-2xl flex flex-col items-center justify-center gap-gutter-md cursor-pointer hover:border-light-primary dark:hover:border-electric-lime transition p-gutter-lg">
            <ImagePlus className="w-12 h-12 text-light-muted dark:text-text-muted" />

            <div className="text-center">
              <p className="font-headline text-title-lg">
                Upload Certificate
              </p>
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted mt-1">
                Choose a JPG or PNG image from your device
              </p>
            </div>

            <span className="px-gutter-lg py-2 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-md">
              Choose Image
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        ) : (
          <>
            <div className="w-full rounded-2xl overflow-hidden border border-light-border dark:border-bento-border">
              <img
                src={preview}
                alt="Uploaded certificate"
                className="w-full max-h-[420px] object-contain bg-black"
              />
            </div>

            {isScanning && (
              <div className="flex items-center gap-2 text-light-muted dark:text-text-muted">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-label text-label-md">
                  Scanning certificate QR code...
                </span>
              </div>
            )}

            {error && (
              <div className="w-full flex items-start gap-2 p-3 rounded-xl bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="font-body text-body-sm">{error}</p>
              </div>
            )}

            {qrResult && (
              <div className="w-full flex flex-col gap-gutter-sm p-gutter-md rounded-2xl border border-light-border dark:border-bento-border">
                <div className="flex items-center gap-2">
                  <ScanQrCode className="w-5 h-5" />
                  <p className="font-headline text-title-md">
                    QR Code Detected
                  </p>
                </div>

                <p className="font-body text-body-sm text-light-muted dark:text-text-muted break-all">
                  {qrResult}
                </p>

                <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                  QR detected. Issuer verification has not yet been performed.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={resetUpload}
              className="px-gutter-lg py-2.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md"
            >
              Upload Another Certificate
            </button>
          </>
        )}
      </div>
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
