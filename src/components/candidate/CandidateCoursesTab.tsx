
import { useMemo, useState } from 'react';
import { Sparkles, Search, BookOpen, RotateCcw } from 'lucide-react';
import type {
  Course,
  CourseDifficulty,
  CourseProvider,
  CourseStatus,
} from '../../types';

interface CandidateCoursesTabProps {
  courses: Course[];
  onOpenCourse: (course: Course) => void;
  onSaveCourse: (course: Course) => void | Promise<void>;
  onEnrollCourse: (course: Course) => void | Promise<void>;
  onUpdateProgress: (
    course: Course,
    progress: number
  ) => void | Promise<void>;
}

type StatusTab = 'All' | CourseStatus;
type PendingAction = 'save' | 'enroll' | 'progress';

const STATUS_TABS: StatusTab[] = [
  'All',
  'Available',
  'Enrolled',
  'Saved',
  'Completed',
];

export function CandidateCoursesTab({
  courses,
  onOpenCourse,
  onSaveCourse,
  onEnrollCourse,
  onUpdateProgress,
}: CandidateCoursesTabProps) {
  const [statusFilter, setStatusFilter] = useState<StatusTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<
    'All' | CourseDifficulty
  >('All');
  const [providerFilter, setProviderFilter] = useState<
    'All' | CourseProvider
  >('All');

  const [pendingAction, setPendingAction] = useState<{
    courseId: string;
    action: PendingAction;
  } | null>(null);

  const courseCounts = useMemo(() => {
    return {
      All: courses.length,
      Available: courses.filter((course) => course.status === 'Available')
        .length,
      Enrolled: courses.filter((course) => course.status === 'Enrolled')
        .length,
      Saved: courses.filter((course) => course.status === 'Saved').length,
      Completed: courses.filter((course) => course.status === 'Completed')
        .length,
    };
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesStatus =
        statusFilter === 'All' || course.status === statusFilter;

      const matchesDifficulty =
        difficultyFilter === 'All' ||
        course.difficulty === difficultyFilter;

      const matchesProvider =
        providerFilter === 'All' || course.provider === providerFilter;

      const matchesSearch =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.provider.toLowerCase().includes(query) ||
        (course.skillGapTag ?? '').toLowerCase().includes(query);

      return (
        matchesStatus &&
        matchesDifficulty &&
        matchesProvider &&
        matchesSearch
      );
    });
  }, [
    courses,
    statusFilter,
    searchQuery,
    difficultyFilter,
    providerFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    difficultyFilter !== 'All' ||
    providerFilter !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setDifficultyFilter('All');
    setProviderFilter('All');
  };

  const runAction = async (
    course: Course,
    action: PendingAction,
    callback: () => void | Promise<void>
  ) => {
    if (pendingAction) return;

    setPendingAction({ courseId: course.id, action });

    try {
      await callback();
    } finally {
      setPendingAction(null);
    }
  };

  const getProviderBadgeClass = (provider: CourseProvider) => {
    switch (provider) {
      case 'NPTEL':
        return 'bg-light-lime-tint dark:bg-lime-tint text-light-on-lime-tint dark:text-on-lime-tint';

      case 'freeCodeCamp':
        return 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint';

      default:
        return 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint';
    }
  };

  const getStatusLabel = (course: Course) => {
    switch (course.status) {
      case 'Completed':
        return 'Completed ✓';

      case 'Enrolled':
        return `Enrolled · ${course.progressPercent ?? 0}%`;

      case 'Saved':
        return 'Saved for Later';

      default:
        return 'Available';
    }
  };

  const getStatusClass = (course: Course) => {
    if (course.status === 'Completed') {
      return 'text-light-on-success-tint dark:text-on-emerald-tint';
    }

    if (course.status === 'Enrolled') {
      return 'text-light-on-violet-tint dark:text-on-violet-tint';
    }

    return 'text-light-muted dark:text-text-muted';
  };

  return (
    <section className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint border border-light-violet/30 dark:border-hyper-violet/40">
            <Sparkles
              className="w-[15px] h-[15px]"
              aria-hidden="true"
            />
            <span className="font-label text-label-md">
              Gemini-Powered Discovery
            </span>
          </div>

          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            AI Engineering Courses
          </h1>

          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Curated technical tracks across Coursera, NPTEL, edX, and
            freeCodeCamp.
          </p>
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-full font-label text-label-md transition duration-state-change ${
                  active
                    ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                    : 'bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card'
                }`}
              >
                {tab}
                <span className="ml-1.5 opacity-70 tabular-nums">
                  {courseCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Search and Filters */}
      <div className="bg-light-card dark:bg-bento-card border border-light-violet/40 dark:border-hyper-violet/40 rounded-3xl p-gutter-md flex flex-col md:flex-row items-stretch md:items-center gap-gutter-md">
        <div className="flex-1 flex items-center gap-gutter-sm">
          <Search
            className="w-[20px] h-[20px] text-light-muted dark:text-text-muted ml-2 shrink-0"
            aria-hidden="true"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search courses, providers, or skills..."
            aria-label="Search courses"
            className="flex-1 min-w-0 bg-transparent border-0 text-light-on-card dark:text-on-bento-card placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-lg focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          <select
            value={difficultyFilter}
            onChange={(event) =>
              setDifficultyFilter(
                event.target.value as 'All' | CourseDifficulty
              )
            }
            aria-label="Filter by difficulty"
            className="px-3 py-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-label-md"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={providerFilter}
            onChange={(event) =>
              setProviderFilter(
                event.target.value as 'All' | CourseProvider
              )
            }
            aria-label="Filter by provider"
            className="px-3 py-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-label-md"
          >
            <option value="All">All Providers</option>
            <option value="Coursera">Coursera</option>
            <option value="NPTEL">NPTEL</option>
            <option value="edX">edX</option>
            <option value="freeCodeCamp">freeCodeCamp</option>
          </select>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between gap-3">
        <p className="font-label text-label-sm text-light-muted dark:text-text-muted">
          Showing{' '}
          <span className="text-light-on-card dark:text-on-bento-card font-semibold">
            {filteredCourses.length}
          </span>{' '}
          of {courses.length} courses
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-violet-tint dark:text-on-violet-tint hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      {/* Course List */}
      {filteredCourses.length === 0 ? (
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-light-elevated dark:bg-bento-elevated flex items-center justify-center">
            <BookOpen
              className="w-6 h-6 text-light-muted dark:text-text-muted"
              aria-hidden="true"
            />
          </div>

          <div>
            <h2 className="font-headline text-title-md text-light-on-card dark:text-on-bento-card">
              {courses.length === 0
                ? 'No courses available yet'
                : 'No matching courses found'}
            </h2>

            <p className="font-body text-body-sm text-light-muted dark:text-text-muted mt-1">
              {courses.length === 0
                ? 'Courses will appear here once they are published.'
                : 'Try changing your search or adjusting the filters.'}
            </p>
          </div>

          {courses.length > 0 && hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-md"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {filteredCourses.map((course) => {
            const progress = course.progressPercent ?? 0;
            const isPending = pendingAction?.courseId === course.id;
            const isBusy = pendingAction !== null;

            return (
              <article
                key={course.id}
                className="h-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                {/* Course Information */}
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`font-label text-label-md px-3 py-1 rounded-full ${getProviderBadgeClass(
                        course.provider
                      )}`}
                    >
                      {course.provider}
                    </span>

                    <span className="font-label text-label-md px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted tabular-nums">
                      {course.difficulty} · {course.durationHours}h
                    </span>
                  </div>

                  <h2 className="font-headline text-title-lg text-light-on-card dark:text-on-bento-card">
                    {course.title}
                  </h2>

                  <p className="font-body text-body-md text-light-muted dark:text-text-muted">
                    {course.description}
                  </p>

                  {course.skillGapTag && (
                    <span className="self-start font-label text-label-sm px-2.5 py-1 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint">
                      Skill: {course.skillGapTag}
                    </span>
                  )}

                  {/* Progress */}
                  {course.status === 'Enrolled' && (
                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm text-light-muted dark:text-text-muted">
                          Learning progress
                        </span>

                        <span className="font-label text-label-sm text-light-on-card dark:text-on-bento-card tabular-nums">
                          {progress}%
                        </span>
                      </div>

                      <div
                        className="w-full h-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated overflow-hidden"
                        role="progressbar"
                        aria-label={`${course.title} progress`}
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full bg-light-violet dark:bg-hyper-violet transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <select
                        aria-label={`Update progress for ${course.title}`}
                        value={progress}
                        disabled={isBusy}
                        onChange={(event) =>
                          runAction(course, 'progress', () =>
                            onUpdateProgress(
                              course,
                              Number(event.target.value)
                            )
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-label-md disabled:opacity-50"
                      >
                        <option value={0}>0% complete</option>
                        <option value={25}>25% complete</option>
                        <option value={50}>50% complete</option>
                        <option value={75}>75% complete</option>
                        <option value={100}>100% · Mark completed</option>
                      </select>

                      {isPending && pendingAction?.action === 'progress' && (
                        <p className="font-label text-label-sm text-light-muted dark:text-text-muted">
                          Updating progress...
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Course Actions */}
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`font-label text-label-md tabular-nums ${getStatusClass(
                        course
                      )}`}
                    >
                      {getStatusLabel(course)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenCourse(course)}
                      className="px-gutter-lg py-2 rounded-full bg-light-elevated dark:bg-bento-elevated text-light-on-elevated dark:text-on-bento-elevated border border-light-border dark:border-bento-border hover:border-light-primary dark:hover:border-electric-lime font-label text-label-md transition duration-state-change"
                    >
                      Open Course ↗
                    </button>
                  </div>

                  {course.status === 'Available' && (
                    <div className="flex gap-gutter-sm">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          runAction(course, 'save', () =>
                            onSaveCourse(course)
                          )
                        }
                        className="flex-1 px-3 py-2 rounded-full border border-light-border dark:border-bento-border text-light-muted dark:text-text-muted hover:border-light-primary dark:hover:border-electric-lime font-label text-label-md transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isPending && pendingAction?.action === 'save'
                          ? 'Saving...'
                          : 'Save for Later'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          runAction(course, 'enroll', () =>
                            onEnrollCourse(course)
                          )
                        }
                        className="flex-1 px-3 py-2 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-md transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isPending && pendingAction?.action === 'enroll'
                          ? 'Enrolling...'
                          : 'Enroll Now'}
                      </button>
                    </div>
                  )}

                  {course.status === 'Saved' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        runAction(course, 'enroll', () =>
                          onEnrollCourse(course)
                        )
                      }
                      className="w-full px-3 py-2 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-md transition duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isPending && pendingAction?.action === 'enroll'
                        ? 'Enrolling...'
                        : 'Enroll Now'}
                    </button>
                  )}

                  {course.status === 'Completed' && (
                    <p className="font-label text-label-sm text-light-on-success-tint dark:text-on-emerald-tint">
                      Learning goal achieved
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
