'use client';

import { useState } from 'react';
import { X, CheckSquare, Download, Trash2, Tag, Send, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BulkAction {
  id: string;
  label: string;
  icon: typeof Download;
  variant?: 'default' | 'danger';
  onClick: (selectedIds: string[]) => void | Promise<void>;
}

interface BulkActionsBarProps {
  selectedIds: string[];
  onClearSelection: () => void;
  actions: BulkAction[];
  totalCount: number;
  onSelectAll?: () => void;
}

export function BulkActionsBar({
  selectedIds,
  onClearSelection,
  actions,
  totalCount,
  onSelectAll,
}: BulkActionsBarProps) {
  const [processing, setProcessing] = useState<string | null>(null);

  if (selectedIds.length === 0) return null;

  const handleAction = async (action: BulkAction) => {
    setProcessing(action.id);
    try {
      await action.onClick(selectedIds);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transform">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xl dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-indigo-600" />
          <span className="text-sm font-medium text-slate-900 dark:text-white">
            {selectedIds.length} selected
          </span>
          {onSelectAll && selectedIds.length < totalCount && (
            <button
              onClick={onSelectAll}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Select all {totalCount}
            </button>
          )}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />

        <div className="flex items-center gap-1">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleAction(action)}
                disabled={processing !== null}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  processing === action.id && 'opacity-60',
                  action.variant === 'danger'
                    ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                )}
              >
                {processing === action.id ? (
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
                {action.label}
              </button>
            );
          })}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />

        <button
          onClick={onClearSelection}
          className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/**
 * Hook for managing row selection state in tables.
 */
export function useRowSelection<T extends { id: string }>(data: T[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === data.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(data.map((d) => d.id)));
    }
  };

  const selectAll = () => setSelectedIds(new Set(data.map((d) => d.id)));
  const clearSelection = () => setSelectedIds(new Set());
  const isSelected = (id: string) => selectedIds.has(id);
  const allSelected = data.length > 0 && selectedIds.size === data.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < data.length;

  return {
    selectedIds: Array.from(selectedIds),
    toggleRow,
    toggleAll,
    selectAll,
    clearSelection,
    isSelected,
    allSelected,
    someSelected,
  };
}
