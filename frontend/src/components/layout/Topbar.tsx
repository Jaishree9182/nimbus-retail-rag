import React from 'react';
import { Menu } from 'lucide-react';
import { Badge } from '../ui';
import type { NavItem } from './navigation';

interface TopbarProps {
  currentPage: NavItem;
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentPage,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-border bg-white p-2 text-navy-900 hover:bg-canvas transition-colors cursor-pointer shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <div className="min-w-0">
            <p className="hidden sm:block text-[11px] font-medium text-text-secondary truncate">
              {currentPage.breadcrumb}
            </p>
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-navy-900 truncate">
                {currentPage.label}
              </h1>
              <span className="hidden md:inline text-xs text-text-secondary truncate">
                {currentPage.description}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Badge variant="neutral" dot>
            Checking connection
          </Badge>
        </div>
      </div>
    </header>
  );
};
