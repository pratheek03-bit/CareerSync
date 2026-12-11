import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  size?: 'sm' | 'md';
  variant?: 'icon' | 'button';
}

export function ThemeToggle({ size = 'sm', variant = 'icon' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="px-4 py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md text-light-on-elevated dark:text-on-bento-elevated hover:border-light-primary dark:hover:border-electric-lime transition duration-state-change whitespace-nowrap shrink-0"
      >
        Toggle Theme
      </button>
    );
  }

  const dim = size === 'md' ? 'w-10 h-10' : 'w-9 h-9';
  const surface =
    size === 'md'
      ? 'bg-light-card dark:bg-bento-card text-light-on-card dark:text-on-bento-card'
      : 'bg-light-elevated dark:bg-bento-elevated text-light-on-elevated dark:text-on-bento-elevated';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title="Toggle Light / Dark Mode"
      aria-label="Toggle color theme"
      className={`inline-flex items-center justify-center ${dim} rounded-full ${surface} border border-light-border dark:border-bento-border hover:border-light-primary dark:hover:border-electric-lime transition duration-state-change shrink-0`}
    >
      {isDark ? (
        <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
