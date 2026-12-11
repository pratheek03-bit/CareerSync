import React from 'react';
import { LucideIcon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';

export interface SidebarNavItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface SidebarLayoutProps<T extends string> {
  brandVariant?: 'default' | 'admin';
  sidebarWidthClass?: string;
  navAriaLabel: string;
  navItems: SidebarNavItem<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  bottomSlot: React.ReactNode;
  children: React.ReactNode;
}

export function SidebarLayout<T extends string>({
  brandVariant = 'default',
  sidebarWidthClass = 'lg:w-64',
  navAriaLabel,
  navItems,
  activeTab,
  onSelectTab,
  bottomSlot,
  children,
}: SidebarLayoutProps<T>) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-obsidian text-light-on-surface dark:text-on-obsidian transition-colors duration-state-change">
      <aside
        className={`w-full ${sidebarWidthClass} shrink-0 bg-light-card dark:bg-bento-card border-b lg:border-b-0 lg:border-r border-light-border dark:border-bento-border p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-lg lg:min-h-screen`}
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <BrandLogo variant={brandVariant} size="sm" to="/" />
            <ThemeToggle size="sm" />
          </div>

          <nav
            aria-label={navAriaLabel}
            className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto pb-1 lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center text-left whitespace-nowrap gap-gutter-sm px-gutter-md py-2.5 rounded-2xl transition duration-state-change shrink-0 ${
                    isActive
                      ? 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime'
                      : 'bg-transparent text-light-muted dark:text-text-muted hover:bg-light-elevated dark:hover:bg-bento-elevated hover:text-light-on-card dark:hover:text-on-bento-card'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {bottomSlot}
      </aside>

      <main className="flex-1 p-gutter-lg lg:p-gutter-xl pb-24 max-w-6xl mx-auto w-full flex flex-col gap-gutter-lg">
        {children}
      </main>
    </div>
  );
}
