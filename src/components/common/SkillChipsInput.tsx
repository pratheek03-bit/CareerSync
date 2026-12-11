import React, { useState } from 'react';
import { X } from 'lucide-react';

interface SkillChipsInputProps {
  skills: string[];
  onChange: (nextSkills: string[]) => void;
  placeholder?: string;
}

export function SkillChipsInput({
  skills,
  onChange,
  placeholder = '+ Add skill & press Enter',
}: SkillChipsInputProps) {
  const [draft, setDraft] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...skills, trimmed]);
    }
    setDraft('');
  };

  const removeSkill = (skillToRemove: string) => {
    onChange(skills.filter((s) => s !== skillToRemove));
  };

  return (
    <div className="flex flex-wrap items-center gap-gutter-sm p-2.5 rounded-2xl bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border">
      {skills.map((skill) => (
        <span
          key={skill}
          className="inline-flex items-center gap-gutter-xs pl-3 pr-2 py-1 rounded-full bg-light-violet-tint dark:bg-violet-tint text-light-on-violet-tint dark:text-on-violet-tint border border-light-violet/30 dark:border-hyper-violet/40"
        >
          <span className="font-label text-label-md">{skill}</span>
          <button
            type="button"
            onClick={() => removeSkill(skill)}
            aria-label={`Remove ${skill}`}
            className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:opacity-75"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="bg-transparent border-0 text-body-sm text-light-on-elevated dark:text-on-bento-elevated placeholder:text-light-muted dark:placeholder:text-text-subtle focus:outline-none focus:ring-0 py-1 px-2 min-w-[160px] flex-1"
      />
    </div>
  );
}
