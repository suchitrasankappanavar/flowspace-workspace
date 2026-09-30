import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { WorkspaceItem, ItemCategory, ItemPriority, ItemStatus } from '../types';

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemData: Omit<WorkspaceItem, 'id' | 'code' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
  editingItem?: WorkspaceItem | null;
  defaultAssignee: string;
}

const CATEGORIES: ItemCategory[] = [
  'Product',
  'Engineering',
  'Operations',
  'Marketing',
  'Finance',
  'Personal',
];

const STATUSES: ItemStatus[] = ['Active', 'In Progress', 'Completed', 'On Hold'];
const PRIORITIES: ItemPriority[] = ['High', 'Medium', 'Low'];

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
  defaultAssignee,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Product');
  const [status, setStatus] = useState<ItemStatus>('Active');
  const [priority, setPriority] = useState<ItemPriority>('Medium');
  const [dueDate, setDueDate] = useState('2026-10-30');
  const [budget, setBudget] = useState('5000');
  const [progress, setProgress] = useState('0');
  const [assignee, setAssignee] = useState(defaultAssignee);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title);
      setDescription(editingItem.description);
      setCategory(editingItem.category);
      setStatus(editingItem.status);
      setPriority(editingItem.priority);
      setDueDate(editingItem.dueDate);
      setBudget(String(editingItem.budget));
      setProgress(String(editingItem.progress));
      setAssignee(editingItem.assignee);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Product');
      setStatus('Active');
      setPriority('Medium');
      setDueDate('2026-10-30');
      setBudget('5000');
      setProgress('0');
      setAssignee(defaultAssignee);
    }
    setErrors({});
  }, [editingItem, defaultAssignee, isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Please provide a brief description (at least 10 characters).';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please select a target due date.';
    }
    const parsedBudget = Number(budget);
    if (Number.isNaN(parsedBudget) || parsedBudget < 0) {
      nextErrors.budget = 'Budget must be a valid non-negative number.';
    }
    const parsedProgress = Number(progress);
    if (Number.isNaN(parsedProgress) || parsedProgress < 0 || parsedProgress > 100) {
      nextErrors.progress = 'Progress must be between 0 and 100.';
    }
    if (assignee.trim().length < 2) {
      nextErrors.assignee = 'Assignee name is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const finalProgress = status === 'Completed' ? 100 : Number(progress);
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        category,
        status,
        priority,
        dueDate,
        budget: Number(budget),
        progress: finalProgress,
        assignee: assignee.trim(),
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="modal-title" className="text-base font-bold text-slate-900 dark:text-white">
            {editingItem ? `Edit Record (${editingItem.code})` : 'Create New Workspace Record'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto" noValidate>
          <div>
            <label
              htmlFor="item-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Record Title *
            </label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q4 API Security Upgrade"
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="item-desc"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Description & Scope *
            </label>
            <textarea
              id="item-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe deliverables, acceptance criteria, or key notes..."
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="item-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Category
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-status"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Status
              </label>
              <select
                id="item-status"
                value={status}
                onChange={(e) => {
                  const nextStatus = e.target.value as ItemStatus;
                  setStatus(nextStatus);
                  if (nextStatus === 'Completed') setProgress('100');
                }}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-priority"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Priority
              </label>
              <select
                id="item-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as ItemPriority)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="item-due"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Target Due Date *
              </label>
              <input
                id="item-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
              {errors.dueDate && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="item-budget"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Allocated Budget ($) *
              </label>
              <input
                id="item-budget"
                type="number"
                min="0"
                step="100"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
              {errors.budget && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.budget}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="item-progress"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Completion ({progress}%)
              </label>
              <input
                id="item-progress"
                type="range"
                min="0"
                max="100"
                step="5"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className="w-full mt-2.5 accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="item-assignee"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Owner / Assignee *
            </label>
            <input
              id="item-assignee"
              type="text"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="e.g. Alex Rivera"
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
            {errors.assignee && (
              <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.assignee}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
            >
              {editingItem ? 'Save Changes' : 'Create Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
