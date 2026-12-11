import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Course, CourseDifficulty, CourseProvider, CourseStatus } from '../../types';

interface CandidateCoursesTabProps {
  courses: Course[];
  onOpenCourse: (course: Course) => void;
}

const STATUS_TABS: ('All' | CourseStatus)[] = ['All', 'Enrolled', 'Saved', 'Completed'];

export function CandidateCoursesTab({ courses, onOpenCourse }: CandidateCoursesTabProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | CourseStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | CourseDifficulty>('All');
  const [providerFilter, setProviderFilter] = useState<'All' | CourseProvider>('All');

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const okStatus = statusFilter === 'All' || course.status === statusFilter;
      const okDiff = difficultyFilter === 'All' || course.difficulty === difficultyFilter;
      const okProv = providerFilter === 'All' || course.provider === providerFilter;
      const okQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.provider.toLowerCase().includes(q);
      return okStatus && okDiff && okProv && okQuery;
    });
  }, [courses, statusFilter, searchQuery, difficultyFilter, providerFilter]);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint border border-light-violet/30 dark:border-hyper-violet/40">
            <Sparkles className="w-[15px] h-[15px]" aria-hidden="true" />
            <span className="font-label text-label-md">Gemini-Powered Discovery</span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            AI Engineering Courses
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Curated technical tracks across Coursera, NPTEL, edX, and freeCodeCamp.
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
                className={`px-3 py-1.5 rounded-full font-label text-label-md transition duration-state-change ${
                  active
                    ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                    : 'bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-muted dark:text-text-muted hover:text-light-on-card dark:hover:text-on-bento-card'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </header>

      {/* Live Gemini Search Bar + Filters */}
      <div className="bg-light-card dark:bg-bento-card border border-light-violet/40 dark:border-hyper-violet/40 rounded-3xl p-gutter-md flex flex-col md:flex-row items-stretch md:items-center gap-gutter-md">
        <div className="flex-1 flex items-center gap-gutter-sm">
          <Sparkles
            className="w-[22px] h-[22px] text-light-on-violet-tint dark:text-on-violet-tint ml-2 shrink-0"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What engineering skill do you want to learn?"
            className="flex-1 bg-transparent border-0 text-light-on-card dark:text-on-bento-card placeholder:text-light-muted dark:placeholder:text-text-subtle text-body-lg focus:outline-none focus:ring-0"
          />
        </div>
        <div className="flex flex-wrap gap-gutter-xs">
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'All' | CourseDifficulty)}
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
            onChange={(e) => setProviderFilter(e.target.value as 'All' | CourseProvider)}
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

      {/* Course Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl text-center">
          <p className="font-headline text-title-md text-light-on-card dark:text-on-bento-card">
            No matching courses found
          </p>
          <p className="font-body text-body-sm text-light-muted dark:text-text-muted mt-1">
            Try clearing your search or selecting All Levels and All Providers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {filteredCourses.map((course) => {
            const providerBadgeCls =
              course.provider === 'NPTEL'
                ? 'bg-light-lime-tint dark:bg-lime-tint text-light-on-lime-tint dark:text-on-lime-tint'
                : course.provider === 'freeCodeCamp'
                  ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                  : 'bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint';

            const statusLabel =
              course.status === 'Completed'
                ? 'Completed ✓'
                : course.status === 'Enrolled'
                  ? `Enrolled · ${course.progressPercent ?? 0}%`
                  : 'Saved';

            const statusTextCls =
              course.status === 'Completed' || (course.progressPercent ?? 0) >= 70
                ? 'text-light-on-success-tint dark:text-on-emerald-tint'
                : course.status === 'Enrolled'
                  ? 'text-light-on-violet-tint dark:text-on-violet-tint'
                  : 'text-light-muted dark:text-text-muted';

            return (
              <article
                key={course.id}
                className="h-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`font-label text-label-md px-3 py-1 rounded-full ${providerBadgeCls}`}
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
                  {typeof course.progressPercent === 'number' && course.status === 'Enrolled' && (
                    <div className="w-full h-1.5 rounded-full bg-light-elevated dark:bg-bento-elevated overflow-hidden">
                      <div
                        className="h-full bg-light-violet dark:bg-hyper-violet"
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className={`font-label text-label-md tabular-nums ${statusTextCls}`}>
                    {statusLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course)}
                    className="px-gutter-lg py-2 rounded-full bg-light-elevated dark:bg-bento-elevated text-light-on-elevated dark:text-on-bento-elevated border border-light-border dark:border-bento-border hover:border-light-primary dark:hover:border-electric-lime font-label text-label-md transition duration-state-change"
                  >
                    Open Course ↗
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
