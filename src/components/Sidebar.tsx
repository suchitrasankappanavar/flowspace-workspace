import React from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  BarChart3,
  Settings,
  Sun,
  Moon,
  LogOut,
  Search,
} from 'lucide-react';
import { ActiveTab, UserProfile } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  user: UserProfile;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
  totalItems: number;
  completedItems: number;
  onQuickSearch: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  user,
  theme,
  onToggleTheme,
  onLogout,
  totalItems,
  completedItems,
  onQuickSearch,
}) => {
  const completionPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const menuItems: { id: ActiveTab; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      id: 'dashboard',
      label: 'Overview Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'workspace',
      label: 'All Records & Tasks',
      icon: <FolderKanban className="w-4 h-4" />,
      count: totalItems,
    },
    {
      id: 'analytics',
      label: 'Reports & Velocity',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Profile & Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[calc(100vh-57px)] justify-between p-4">
      <div className="space-y-6">
        {/* Quick Search Trigger */}
        <button
          type="button"
          onClick={onQuickSearch}
          className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span>Search records...</span>
          </span>
          <kbd className="font-mono text-[11px] text-slate-400 dark:text-slate-500">/</kbd>
        </button>

        {/* Primary Workspace Navigation */}
        <div className="space-y-1">
          <p className="px-3 text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
            Workspace Navigation
          </p>
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Execution Progress Summary (Unboxed clean layout) */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 px-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Completion Rate</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {completionPct}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {completedItems} of {totalItems} completed
          </p>
        </div>
      </div>

      {/* Bottom Account & Theme Controls */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">Appearance</span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between px-2 py-1.5">
          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            className="flex items-center gap-2.5 text-left min-w-0 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center text-xs font-mono font-semibold shrink-0">
              {user.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {user.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.role}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
