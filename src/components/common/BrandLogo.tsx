import { ArrowLeftRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'default' | 'admin';
  size?: 'sm' | 'md';
  to?: string;
}

export function BrandLogo({ variant = 'default', size = 'sm', to = '/' }: BrandLogoProps) {
  const boxSize = size === 'md' ? 'w-10 h-10' : 'w-9 h-9';
  const iconSize = size === 'md' ? 'w-[22px] h-[22px]' : 'w-5 h-5';

  return (
    <Link to={to} className="flex items-center gap-gutter-sm shrink-0">
      <div
        className={`${boxSize} rounded-xl bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime flex items-center justify-center`}
      >
        {variant === 'admin' ? (
          <ShieldCheck className={iconSize} aria-hidden="true" />
        ) : (
          <ArrowLeftRight className={iconSize} aria-hidden="true" />
        )}
      </div>
      <span className="font-headline text-headline-sm text-light-on-surface dark:text-on-obsidian tracking-tight whitespace-nowrap">
        CareerSync
      </span>
    </Link>
  );
}
