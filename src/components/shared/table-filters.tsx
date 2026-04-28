'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, X, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

interface TableFiltersProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters: FilterConfig[];
  activeFilters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  onClearFilters: () => void;
  dateRange?: { from: string; to: string };
  onDateRangeChange?: (from: string, to: string) => void;
  showDateRange?: boolean;
}

export function TableFilters({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters,
  activeFilters,
  onFilterChange,
  onClearFilters,
  dateRange,
  onDateRangeChange,
  showDateRange = false,
}: TableFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = Object.values(activeFilters).filter(Boolean).length + (dateRange?.from ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-8"
          />
          {searchValue && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className={cn(activeCount > 0 && 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-300')}
        >
          <Filter className="mr-1.5 h-3.5 w-3.5" />
          Filters
          {activeCount > 0 && (
            <span className="ml-1.5 rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </Button>

        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="text-gray-500">
            <X className="mr-1 h-3.5 w-3.5" />Clear all
          </Button>
        )}
      </div>

      {expanded && (
        <div className="flex flex-wrap items-end gap-3 rounded-lg border border-gray-100 bg-gray-50/50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          {filters.map((filter) => (
            <div key={filter.key} className="min-w-[140px]">
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-gray-500">
                {filter.label}
              </label>
              <select
                value={activeFilters[filter.key] || ''}
                onChange={(e) => onFilterChange(filter.key, e.target.value)}
                className="w-full rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-sm text-gray-700 dark:border-slate-600 dark:bg-slate-800 dark:text-gray-300"
              >
                <option value="">All</option>
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {showDateRange && onDateRangeChange && (
            <>
              <div className="min-w-[140px]">
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-gray-500">
                  From
                </label>
                <input
                  type="date"
                  value={dateRange?.from || ''}
                  onChange={(e) => onDateRangeChange(e.target.value, dateRange?.to || '')}
                  className="w-full rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-sm text-gray-700 dark:border-slate-600 dark:bg-slate-800 dark:text-gray-300"
                />
              </div>
              <div className="min-w-[140px]">
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-gray-500">
                  To
                </label>
                <input
                  type="date"
                  value={dateRange?.to || ''}
                  onChange={(e) => onDateRangeChange(dateRange?.from || '', e.target.value)}
                  className="w-full rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-sm text-gray-700 dark:border-slate-600 dark:bg-slate-800 dark:text-gray-300"
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function useTableFilters(initialFilters: Record<string, string> = {}) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>(initialFilters);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const updateFilter = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setDateRange({ from: '', to: '' });
    setSearch('');
  }, []);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    if (dateRange.from) params.set('from', dateRange.from);
    if (dateRange.to) params.set('to', dateRange.to);
    return params.toString();
  }, [search, filters, dateRange]);

  return {
    search,
    setSearch,
    filters,
    updateFilter,
    clearFilters,
    dateRange,
    setDateRange,
    buildQueryString,
  };
}
