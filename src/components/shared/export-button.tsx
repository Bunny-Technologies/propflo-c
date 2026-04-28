'use client';

import { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, FileText, ChevronDown } from 'lucide-react';
import { type ExportColumn, exportToCSV, exportToExcel } from '@/lib/export-utils';
import { cn } from '@/lib/utils';

interface ExportButtonProps<T> {
  data: T[];
  columns: ExportColumn<T>[];
  filename: string;
  disabled?: boolean;
}

export function ExportButton<T>({ data, columns, filename, disabled }: ExportButtonProps<T>) {
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleExport = async (format: 'csv' | 'excel') => {
    setExporting(true);
    try {
      const ts = new Date().toISOString().slice(0, 10);
      const fname = `${filename}_${ts}`;
      if (format === 'csv') exportToCSV(data, columns, fname);
      else await exportToExcel(data, columns, fname);
    } finally {
      setExporting(false);
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        disabled={disabled || data.length === 0}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700',
          'hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed',
          'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
          'transition-colors'
        )}
      >
        <Download className="h-4 w-4" />
        Export
        <ChevronDown className={cn('h-3 w-3 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <button
            onClick={() => handleExport('csv')}
            disabled={exporting}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <FileText className="h-4 w-4 text-green-600" />
            Export as CSV
          </button>
          <button
            onClick={() => handleExport('excel')}
            disabled={exporting}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <FileSpreadsheet className="h-4 w-4 text-blue-600" />
            Export as Excel
          </button>
        </div>
      )}
    </div>
  );
}
