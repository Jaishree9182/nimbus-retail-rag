import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from './navigation';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const sidebarContent = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <aside
        className={[
          'flex h-full flex-col bg-navy-900 text-slate-100 border-r border-navy-800 transition-all duration-200 ease-out select-none',
          isCompact ? 'w-[72px]' : 'w-64',
        ].join(' ')}
        aria-label="Primary navigation"
      >
        {/* Brand */}
        <div
          className={[
            'flex h-16 items-center border-b border-navy-800/90 shrink-0',
            isCompact ? 'justify-center px-3' : 'justify-between px-5',
          ].join(' ')}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center shrink-0">
              <Cloud className="h-4.5 w-4.5" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-tight text-white truncate">
                  Nimbus
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  Retail Intelligence
                </p>
              </div>
            )}
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {!isCompact && (
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => {
                  if (isMobile) onCloseMobile();
                }}
                title={isCompact ? item.label : undefined}
                className={({ isActive }) =>
                  [
                    'group flex items-center rounded-lg text-sm font-medium transition-all duration-150',
                    isCompact ? 'justify-center px-2.5 py-2.5' : 'gap-3 px-3 py-2.5',
                    isActive
                      ? 'bg-navy-800 text-white shadow-[var(--shadow-subtle)] ring-1 ring-white/10'
                      : 'text-slate-400 hover:bg-navy-800/60 hover:text-slate-100',
                  ].join(' ')
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!isCompact && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse Control (Desktop) */}
        {!isMobile && (
          <div className="border-t border-navy-800/90 p-3 shrink-0">
            <button
              type="button"
              onClick={onToggleCollapse}
              className={[
                'flex w-full items-center rounded-lg py-2 text-xs font-medium text-slate-400 hover:bg-navy-800/70 hover:text-slate-100 transition-colors cursor-pointer',
                isCompact ? 'justify-center px-2' : 'justify-between px-3',
              ].join(' ')}
              aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {!isCompact && <span>Collapse</span>}
              {isCompact ? (
                <ChevronRight className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronLeft className="h-4 w-4 shrink-0" />
              )}
            </button>
          </div>
        )}
      </aside>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-screen sticky top-0 shrink-0">
        {sidebarContent(false)}
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-900/50 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
