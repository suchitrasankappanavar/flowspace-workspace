import React from 'react';
import { Download } from 'lucide-react';
import { WorkspaceItem, ItemCategory, ItemStatus } from '../types';

interface AnalyticsViewProps {
  items: WorkspaceItem[];
  appName: string;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ items, appName }) => {
  const totalBudget = items.reduce((sum, i) => sum + i.budget, 0);
  const completedBudget = items
    .filter((i) => i.status === 'Completed')
    .reduce((sum, i) => sum + i.budget, 0);

  const statuses: ItemStatus[] = ['Completed', 'In Progress', 'Active', 'On Hold'];
  const categories: ItemCategory[] = [
    'Engineering',
    'Product',
    'Operations',
    'Marketing',
    'Finance',
    'Personal',
  ];

  const handleExportCSV = () => {
    const headers = [
      'Code',
      'Title',
      'Category',
      'Status',
      'Priority',
      'Assignee',
      'Due Date',
      'Budget ($)',
      'Progress (%)',
    ];
    const rows = items.map((item) => [
      item.code,
      `"${item.title.replace(/"/g, '""')}"`,
      item.category,
      item.status,
      item.priority,
      `"${item.assignee}"`,
      item.dueDate,
      item.budget,
      item.progress,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `${appName.toLowerCase().replace(/\s+/g, '-')}-report.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-20 md:pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Analytics & Financial Breakdown
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track execution velocity, budget utilization, and department distribution.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Status Distribution & Budget Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Status Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Breakdown of all {items.length} records by current workflow stage.
            </p>
          </div>

          <div className="space-y-4">
            {statuses.map((st) => {
              const matched = items.filter((i) => i.status === st);
              const pct = items.length > 0 ? Math.round((matched.length / items.length) * 100) : 0;
              const barColor =
                st === 'Completed'
                  ? 'bg-emerald-600'
                  : st === 'In Progress'
                  ? 'bg-blue-600'
                  : st === 'Active'
                  ? 'bg-slate-700 dark:bg-slate-300'
                  : 'bg-amber-500';

              return (
                <div key={st} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{st}</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {matched.length} records · {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} transition-all duration-200`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Budget & Delivery Health
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Financial commitment across completed and in-flight deliverables.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Committed Budget</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                ${totalBudget.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Delivered Value (Completed)</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                ${completedBudget.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center justify-between">
              <span>Remaining Active Budget</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                ${(totalBudget - completedBudget).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Average Record Budget</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                ${items.length > 0 ? Math.round(totalBudget / items.length).toLocaleString() : 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Ledger Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Department & Category Ledger
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                <th className="py-3 px-6">Category</th>
                <th className="py-3 px-4 text-right">Records</th>
                <th className="py-3 px-4 text-right">Completed</th>
                <th className="py-3 px-4 text-right">Avg Completion</th>
                <th className="py-3 px-6 text-right">Allocated Budget</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {categories.map((cat) => {
                const catItems = items.filter((i) => i.category === cat);
                const catCompleted = catItems.filter((i) => i.status === 'Completed').length;
                const catAvg =
                  catItems.length > 0
                    ? Math.round(
                        catItems.reduce((s, i) => s + i.progress, 0) / catItems.length
                      )
                    : 0;
                const catBudget = catItems.reduce((s, i) => s + i.budget, 0);

                return (
                  <tr
                    key={cat}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-white">
                      {cat}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {catItems.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {catCompleted}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {catAvg}%
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      ${catBudget.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
