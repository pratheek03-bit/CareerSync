import { ActivityBarChart } from '../common/ActivityBarChart';
import {
  ActivityBarPoint,
  ActivityFeedItem,
  CandidateProfile,
  CandidateStats,
  Course,
  Internship,
} from '../../types';

export type CandidateTabId =
  | 'overview'
  | 'courses'
  | 'roadmap'
  | 'internships'
  | 'applications'
  | 'certificates'
  | 'resume'
  | 'profile'
  | 'settings';

interface CandidateOverviewTabProps {
  profile: CandidateProfile;
  stats: CandidateStats;
  weeklyActivity: ActivityBarPoint[];
  activityFeed: ActivityFeedItem[];
  recommendedInternship?: Internship;
  recommendedCourse?: Course;
  onNavigateTab: (tab: CandidateTabId) => void;
  onOneClickApply: (internship: Internship) => void;
}

export function CandidateOverviewTab({
  profile,
  stats,
  weeklyActivity,
  activityFeed,
  recommendedInternship,
  recommendedCourse,
  onNavigateTab,
  onOneClickApply,
}: CandidateOverviewTabProps) {
  const firstName = profile.fullName.split(' ')[0] || profile.fullName;

  return (
    <section className="flex flex-col gap-gutter-lg">
      {/* Welcome Header */}
      <header className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
            Candidate Overview · /candidate/dashboard
          </p>
          <h1 className="font-headline text-headline-lg text-light-on-card dark:text-on-bento-card">
            Welcome back, {firstName}
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Goal: {profile.targetRole} · {profile.college} ({profile.graduationYear})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="px-gutter-md py-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border">
            <p className="font-label text-label-md text-light-muted dark:text-text-muted">
              Profile Completion
            </p>
            <p className="font-headline text-headline-sm tabular-nums text-light-on-card dark:text-on-bento-card">
              {profile.profileCompletion}%
            </p>
          </div>
          <div className="px-gutter-md py-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border">
            <p className="font-label text-label-md text-light-muted dark:text-text-muted">
              Career Progress
            </p>
            <p className="font-headline text-headline-sm tabular-nums text-light-on-violet-tint dark:text-on-violet-tint">
              {profile.careerReadiness}% Ready
            </p>
          </div>
        </div>
      </header>

      {/* 6 Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Total Applications
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-card dark:text-on-bento-card mt-1">
            {stats.totalApplications}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Under Review
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-card dark:text-on-bento-card mt-1">
            {stats.underReview}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Shortlisted
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-violet-tint dark:text-on-violet-tint mt-1">
            {stats.shortlisted}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">Selected</p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-success-tint dark:text-on-emerald-tint mt-1">
            {stats.selected}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Courses Done
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-card dark:text-on-bento-card mt-1">
            {stats.coursesDone}
          </p>
        </div>
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-2xl p-gutter-md">
          <p className="font-label text-label-md text-light-muted dark:text-text-muted">
            Verified Certs
          </p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-success-tint dark:text-on-emerald-tint mt-1">
            {stats.verifiedCerts}
          </p>
        </div>
      </div>

      {/* Career Progress + Weekly Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-7 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
                Weekly Learning Activity
              </h2>
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                11.5 hrs logged this week · Roadmap 64% complete
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('roadmap')}
              className="px-3 py-1.5 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint font-label text-label-md whitespace-nowrap shrink-0"
            >
              View Roadmap →
            </button>
          </div>
          <ActivityBarChart points={weeklyActivity} />
          <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-bento-border">
            <span className="font-label text-label-md text-light-muted dark:text-text-muted">
              Acquired: {profile.skills.slice(0, 3).join(', ')}
            </span>
            <span className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
              Learning: {profile.learningSkills.join(', ')}
            </span>
          </div>
        </article>

        {/* Recent Activity */}
        <article className="lg:col-span-5 bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
            Recent Activity
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {activityFeed.map((item) => {
              const badgeCls =
                item.badgeTone === 'success'
                  ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                  : 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint';

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex items-center justify-between gap-gutter-sm"
                >
                  <div>
                    <p className="font-label text-label-lg text-light-on-card dark:text-on-bento-card">
                      {item.title}
                    </p>
                    <p className="font-body text-body-sm text-light-muted dark:text-text-muted">
                      {item.subtitle}
                    </p>
                  </div>
                  <span
                    className={`font-label text-label-md px-2.5 py-1 rounded-full shrink-0 ${badgeCls}`}
                  >
                    {item.badgeText}
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      {/* Recommended Internships & Recommended Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {recommendedInternship && (
          <article className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
                Recommended Internships
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('internships')}
                className="text-light-on-violet-tint dark:text-on-violet-tint hover:underline font-label text-label-md"
              >
                Browse All →
              </button>
            </div>
            <div className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-col gap-gutter-sm">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <p className="font-label text-label-md text-light-muted dark:text-text-muted">
                    {recommendedInternship.company} · {recommendedInternship.location}
                  </p>
                  <h3 className="font-headline text-title-md text-light-on-card dark:text-on-bento-card">
                    {recommendedInternship.title}
                  </h3>
                </div>
                <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint tabular-nums shrink-0">
                  {recommendedInternship.matchPercent}% Match
                </span>
              </div>
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted tabular-nums">
                {recommendedInternship.stipend} · {recommendedInternship.duration} ·{' '}
                {recommendedInternship.skills.join(', ')}
              </p>
              <div className="flex items-center gap-gutter-sm pt-1">
                <button
                  type="button"
                  disabled={recommendedInternship.applied}
                  onClick={() => onOneClickApply(recommendedInternship)}
                  className={`px-gutter-md py-1.5 rounded-full font-label text-label-md transition duration-state-change ${
                    recommendedInternship.applied
                      ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                      : 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90'
                  }`}
                >
                  {recommendedInternship.applied ? 'Application Submitted ✓' : '1-Click Apply'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('internships')}
                  className="px-gutter-md py-1.5 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-on-card dark:text-on-bento-card font-label text-label-md"
                >
                  View Details
                </button>
              </div>
            </div>
          </article>
        )}

        {recommendedCourse && (
          <article className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
                Recommended Learning
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('courses')}
                className="text-light-on-violet-tint dark:text-on-violet-tint hover:underline font-label text-label-md"
              >
                All Courses →
              </button>
            </div>
            <div className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-col gap-gutter-sm">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
                    {recommendedCourse.skillGapTag || 'Skill Gap: CUDA Kernels'}
                  </p>
                  <h3 className="font-headline text-title-md text-light-on-card dark:text-on-bento-card">
                    {recommendedCourse.title}
                  </h3>
                </div>
                <span className="font-label text-label-md tabular-nums text-light-muted dark:text-text-muted">
                  {recommendedCourse.progressPercent ?? 45}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-card dark:bg-bento-card overflow-hidden">
                <div
                  className="h-full bg-light-violet dark:bg-hyper-violet rounded-full"
                  style={{ width: `${recommendedCourse.progressPercent ?? 45}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('courses')}
                className="self-start px-gutter-md py-1.5 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-on-card dark:text-on-bento-card font-label text-label-md"
              >
                Continue Learning
              </button>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
