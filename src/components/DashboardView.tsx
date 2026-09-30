import React, { useState } from 'react';
import {
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { WorkspaceItem, UserProfile, ActiveTab } from '../types';

interface DashboardViewProps {
  user: UserProfile;
  appName: string;
  appPurpose: string;
  items: WorkspaceItem[];
  onNavigate: (tab: ActiveTab) => void;
  onOpenNewItem: () => void;
  onQuickAdd: (title: string) => void;
  onEditItem: (item: WorkspaceItem) => void;
  onToggleComplete: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  appName,
  appPurpose,
  items,
  onNavigate,
  onOpenNewItem,
  onQuickAdd,
  onEditItem,
  onToggleComplete,
  onDeleteItem,
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickError, setQuickError] = useState('');

  const totalCount = items.length;
  const completedCount = items.filter((i) => i.status === 'Completed').length;
  const inProgressCount = items.filter(
    (i) => i.status === 'In Progress' || i.status === 'Active'
  ).length;
  const highPriorityPending = items.filter(
    (i) => i.priority === 'High' && i.status !== 'Completed'
  );
  const totalBudget = items.reduce((sum, item) => sum + item.budget, 0);
  const avgProgress =
    totalCount > 0
      ? Math.round(items.reduce((sum, item) => sum + item.progress, 0) / totalCount)
      : 0;

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTitle.trim().length < 3) {
      setQuickError('Enter at least 3 characters to quick-add a record.');
      return;
    }
    setQuickError('');
    onQuickAdd(quickTitle.trim());
    setQuickTitle('');
  };

  // Group by category for summary
  const categoryStats = (
    ['Engineering', 'Product', 'Operations', 'Marketing', 'Finance', 'Personal'] as const
  )
    .map((cat) => {
      const catItems = items.filter((i) => i.category === cat);
      const catBudget = catItems.reduce((s, i) => s + i.budget, 0);
      return {
        category: cat,
        count: catItems.length,
        budget: catBudget,
        share: totalCount > 0 ? Math.round((catItems.length / totalCount) * 100) : 0,
      };
    })
    .filter((c) => c.count > 0);

  return (
    <div className="space-y-8 pb-20 md:pb-10">
      {/* Welcome & Purpose Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {appName} · {user.department}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 [text-wrap:balance]">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {appPurpose}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            View All Records
          </button>
          <button
            type="button"
            onClick={onOpenNewItem}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Record</span>
          </button>
        </div>
      </div>

      {/* 4 Key Operational Metrics (Single-Elevation Stat Grid, Tabular Numerals) */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active & In Progress
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">
            {inProgressCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Out of <span className="font-mono tabular-nums">{totalCount}</span> total records
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Overall Progress
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">
            {avgProgress}%
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-mono tabular-nums">
            {completedCount} completed milestones
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            High Priority Open
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">
            {highPriorityPending.length}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
            {highPriorityPending.length > 0
              ? 'Requires immediate focus'
              : 'All high-priority items clear'}
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Allocated Budget
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-2">
            ${totalBudget.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Across <span className="font-mono tabular-nums">{categoryStats.length}</span> active categories
          </p>
        </div>
      </section>

      {/* Quick Capture Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
        <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row gap-3" noValidate>
          <div className="flex-1">
            <label htmlFor="quick-add-input" className="sr-only">
              Quick add new task or project
            </label>
            <input
              id="quick-add-input"
              type="text"
              value={quickTitle}
              onChange={(e) => {
                setQuickTitle(e.target.value);
                if (quickError) setQuickError('');
              }}
              placeholder="Quickly capture a new task, milestone, or deliverable..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
            {quickError && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                {quickError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Quick Add Record
          </button>
        </form>
      </section>

      {/* Main Two-Column Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Priority Queue & Recent Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Priority Execution Queue
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <span>Open full workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
            {items.slice(0, 5).map((item) => {
              const isCompleted = item.status === 'Completed';
              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleComplete(item.id)}
                      aria-label={
                        isCompleted ? `Mark ${item.title} active` : `Mark ${item.title} completed`
                      }
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 hover:border-blue-600'
                      }`}
                    >
                      {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>

                    <div className="min-w-0">
                      <h3
                        className={`text-sm font-semibold text-slate-900 dark:text-white leading-snug ${
                          isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''
                        }`}
                      >
                        {item.title}
                      </h3>

                      {/* Zero-Pill Metadata Discipline: Clean unboxed text separated by middle dots */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                        <span className="font-mono tabular-nums">{item.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            item.priority === 'High'
                              ? 'text-amber-700 dark:text-amber-400 font-medium'
                              : ''
                          }
                        >
                          {item.priority} Priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Due {item.dueDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-8 sm:pl-0">
                    <div className="text-right">
                      <span className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {item.progress}%
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.status}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        aria-label={`Edit ${item.title}`}
                        className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Category Distribution & Status Summary */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Allocation by Category
          </h2>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            {categoryStats.map((stat) => (
              <div key={stat.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {stat.category}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {stat.count} items · ${stat.budget.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${Math.max(stat.share, 8)}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Completed Records</span>
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {completedCount}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Active / In Progress</span>
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {inProgressCount}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>High Priority Open</span>
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {highPriorityPending.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
