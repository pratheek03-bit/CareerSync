import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Internship, InternshipBranch, WorkMode } from '../../types';

interface CandidateInternshipsTabProps {
  internships: Internship[];
  onApply: (internship: Internship) => void;
}

const BRANCH_OPTIONS: InternshipBranch[] = ['All', 'Software', 'AI/ML', 'Embedded', 'Core'];

export function CandidateInternshipsTab({
  internships,
  onApply,
}: CandidateInternshipsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [workMode, setWorkMode] = useState<'All' | WorkMode>('All');
  const [branch, setBranch] = useState<InternshipBranch>('All');
  const [sortBy, setSortBy] = useState<'relevance' | 'stipend' | 'newest'>('relevance');
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = internships.filter((item) => {
      const okBranch = branch === 'All' || item.branch === branch;
      const okMode = workMode === 'All' || item.workMode === workMode;
      const okQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.skills.some((s) => s.toLowerCase().includes(q));
      return okBranch && okMode && okQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stipend') return b.stipendValue - a.stipendValue;
      if (sortBy === 'newest') return b.postedTimestamp - a.postedTimestamp;
      return b.matchPercent - a.matchPercent;
    });
  }, [internships, searchQuery, workMode, branch, sortBy]);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            Open Internships
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            AI-matched engineering roles with 1-click application.
          </p>
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'relevance' | 'stipend' | 'newest')}
          aria-label="Sort internships"
          className="px-3 py-2 rounded-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border text-light-on-card dark:text-on-bento-card text-label-md"
        >
          <option value="relevance">Sort: AI Relevance</option>
          <option value="stipend">Sort: Highest Stipend</option>
          <option value="newest">Sort: Newest</option>
        </select>
      </header>

      {/* Search & Multi-Filters */}
      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-md flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row gap-gutter-sm">
          <div className="relative flex-1 flex items-center">
            <Search
              aria-hidden="true"
              className="w-5 h-5 text-light-muted dark:text-text-muted absolute left-4 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roles, companies, or skills..."
              className="w-full pl-11 pr-gutter-md py-2.5 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-electric-lime"
            />
          </div>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as 'All' | WorkMode)}
            aria-label="Work mode filter"
            className="px-4 py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-label-md"
          >
            <option value="All">Work Mode: All</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Branch filters">
          {BRANCH_OPTIONS.map((option) => {
            const active = branch === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setBranch(option)}
                className={`px-gutter-md py-1.5 rounded-full font-label text-label-md transition duration-state-change ${
                  active
                    ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                    : 'bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted border border-light-border dark:border-bento-border hover:text-light-on-elevated dark:hover:text-on-bento-elevated'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Internship Cards */}
      {filtered.length === 0 ? (
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-xl text-center">
          <p className="font-headline text-title-md text-light-on-card dark:text-on-bento-card">
            No internships match your filters
          </p>
          <p className="font-body text-body-sm text-light-muted dark:text-text-muted mt-1">
            Switch branch or work mode filters to view available engineering openings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="h-full bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint tabular-nums">
                      {item.company} · {item.matchPercent}% AI Match
                    </p>
                    <h2 className="font-headline text-title-lg text-light-on-card dark:text-on-bento-card">
                      {item.title}
                    </h2>
                  </div>
                  <span className="font-label text-label-md tabular-nums px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border shrink-0">
                    {item.stipend}
                  </span>
                </header>
                <p className="font-body text-body-md text-light-muted dark:text-text-muted">
                  {item.location} · {item.duration} · Deadline: {item.deadline}
                </p>
                <div className="flex flex-wrap gap-gutter-xs">
                  {item.skills.map((skill) => (
                    <span
                      key={skill}
                      className="font-label text-label-md px-3 py-1 rounded-full bg-light-elevated dark:bg-bento-elevated text-light-muted dark:text-text-muted"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <footer className="pt-gutter-sm border-t border-light-border dark:border-bento-border flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setSelectedInternship(item)}
                  className="px-gutter-md py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated font-label text-label-md whitespace-nowrap"
                >
                  View Details
                </button>
                <button
                  type="button"
                  disabled={item.applied}
                  onClick={() => onApply(item)}
                  className={`flex-1 py-2 rounded-full font-label text-label-md transition duration-state-change ${
                    item.applied
                      ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                      : 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90'
                  }`}
                >
                  {item.applied ? 'Application Submitted ✓' : '1-Click Apply'}
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}

      {/* Internship Detail Modal */}
      <Modal
        open={Boolean(selectedInternship)}
        onClose={() => setSelectedInternship(null)}
        kicker={selectedInternship?.company}
        title={selectedInternship?.title || ''}
        subtitle={
          selectedInternship
            ? `${selectedInternship.stipend} · ${selectedInternship.duration} · ${selectedInternship.location}`
            : undefined
        }
      >
        {selectedInternship && (
          <>
            <p className="font-body text-body-md text-light-muted dark:text-text-muted">
              {selectedInternship.description}
            </p>
            <button
              type="button"
              disabled={selectedInternship.applied}
              onClick={() => {
                onApply(selectedInternship);
                setSelectedInternship(null);
              }}
              className={`w-full py-2.5 rounded-full font-label text-label-lg transition duration-state-change ${
                selectedInternship.applied
                  ? 'bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint'
                  : 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime hover:opacity-90'
              }`}
            >
              {selectedInternship.applied ? 'Already Applied ✓' : '1-Click Apply Now'}
            </button>
          </>
        )}
      </Modal>
    </section>
  );
}
