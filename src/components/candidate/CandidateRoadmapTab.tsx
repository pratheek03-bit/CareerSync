
import { useState } from 'react';
import { RoadmapPhase } from '../../types';

interface CandidateRoadmapTabProps {
  phases: RoadmapPhase[];
  onToggleTask: (phaseId: string, taskId: string) => void;
  onRegenerate: (
    targetRole: string,
    currentSkills: string,
    timeline: string
  ) => Promise<void>;
}

export function CandidateRoadmapTab({
  phases,
  onToggleTask,
  onRegenerate,
}: CandidateRoadmapTabProps) {
  const [targetRole, setTargetRole] = useState('');
  const [currentSkills, setCurrentSkills] = useState('');
  const [timeline, setTimeline] = useState('6 Weeks');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');

  const totalTasks = phases.reduce(
    (acc, phase) => acc + phase.tasks.length,
    0
  );

  const completedTasks = phases.reduce(
    (acc, phase) =>
      acc + phase.tasks.filter((task) => task.completed).length,
    0
  );

  const overallPercent =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const handleGenerate = async () => {
    if (!targetRole.trim() || !currentSkills.trim()) {
      setGenerationError(
        'Please enter your target role and current skills.'
      );
      return;
    }

    setIsGenerating(true);
    setGenerationError('');

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      const timeout = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(
            new Error(
              'The request is taking too long. Check your connection and backend logs before trying again.'
            )
          );
        }, 90000);
      });

      await Promise.race([
        onRegenerate(
          targetRole.trim(),
          currentSkills.trim(),
          timeline
        ),
        timeout,
      ]);
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : 'Unable to generate your roadmap.'
      );
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-on-obsidian">
            AI Career Roadmap
          </h1>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted">
            Structured timeline tailored to your target role, skills, and deadline.
          </p>
        </div>

        <span className="font-label text-label-lg px-4 py-1.5 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint tabular-nums">
          {overallPercent}% Overall Completion
        </span>
      </header>

      {/* Roadmap Generator */}
      <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-md grid grid-cols-1 md:grid-cols-4 gap-gutter-sm items-end">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-muted dark:text-text-muted">
            Target Role
          </span>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. AI Engineer"
            disabled={isGenerating}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-muted dark:text-text-muted">
            Current Skills
          </span>
          <input
            type="text"
            value={currentSkills}
            onChange={(e) => setCurrentSkills(e.target.value)}
            placeholder="e.g. Python, SQL, React"
            disabled={isGenerating}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-muted dark:text-text-muted">
            Target Timeline
          </span>
          <select
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            disabled={isGenerating}
            className="px-3 py-2 rounded-xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border text-light-on-elevated dark:text-on-bento-elevated text-body-md"
          >
            <option>6 Weeks</option>
            <option>12 Weeks</option>
            <option>6 Months</option>
          </select>
        </label>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="px-gutter-lg py-2.5 rounded-full bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime font-label text-label-lg hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition duration-state-change"
        >
          {isGenerating ? 'Generating...' : 'Generate Roadmap'}
        </button>
      </div>

      {generationError && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {generationError}
        </div>
      )}

      {/* Learning Phases */}
      {phases.length === 0 ? (
        <div className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-8 text-center">
          <h2 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
            No roadmap generated yet
          </h2>
          <p className="font-body text-body-md text-light-muted dark:text-text-muted mt-2">
            Enter your target role and skills, then generate your personalized learning roadmap.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {phases.map((phase) => {
            const done = phase.tasks.filter(
              (task) => task.completed
            ).length;

            return (
              <article
                key={phase.id}
                className="bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md"
              >
                <header className="flex items-center justify-between gap-gutter-md">
                  <div>
                    <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
                      {phase.phaseLabel}
                    </p>
                    <h2 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
                      {phase.title}
                    </h2>
                  </div>

                  <span className="font-label text-label-md px-3 py-1 rounded-full bg-light-success-tint dark:bg-emerald-tint text-light-on-success-tint dark:text-on-emerald-tint tabular-nums shrink-0">
                    {done}/{phase.tasks.length} Tasks Done
                  </span>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    {phase.tasks.map((task) => (
                      <label
                        key={task.id}
                        className="flex items-center gap-gutter-sm p-3 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() =>
                            onToggleTask(phase.id, task.id)
                          }
                          className="rounded text-light-primary dark:text-electric-lime focus:ring-0"
                        />

                        <span className="font-body text-body-md text-light-on-elevated dark:text-on-bento-elevated">
                          {task.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="p-gutter-md rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border flex flex-col justify-between gap-gutter-sm">
                    <div>
                      <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint">
                        Recommended Course &amp; Project
                      </p>

                      <p className="font-body text-body-md text-light-on-elevated dark:text-on-bento-elevated mt-1">
                        {phase.recommendedNote}
                      </p>
                    </div>

                    <span className="font-body text-body-sm text-light-muted dark:text-text-muted tabular-nums">
                      Estimated duration: {phase.estimatedHours} hours
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
