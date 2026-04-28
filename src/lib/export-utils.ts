/**
 * Client-side export utilities for CSV and Excel.
 * PDF generation uses @react-pdf/renderer in dedicated components.
 */

export interface ExportColumn<T = Record<string, unknown>> {
  header: string;
  accessor: keyof T | ((row: T) => string | number);
  format?: 'currency' | 'date' | 'percent' | 'number';
}

function formatValue(value: unknown, format?: ExportColumn['format']): string {
  if (value === null || value === undefined) return '';
  const str = String(value);

  switch (format) {
    case 'currency': {
      const num = typeof value === 'bigint' ? Number(value) / 100 : Number(value);
      if (isNaN(num)) return str;
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num);
    }
    case 'date': {
      const d = new Date(str);
      return isNaN(d.getTime()) ? str : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    case 'percent':
      return `${Number(value).toFixed(1)}%`;
    case 'number':
      return new Intl.NumberFormat('en-IN').format(Number(value));
    default:
      return str;
  }
}

function getValue<T>(row: T, col: ExportColumn<T>): string {
  const raw = typeof col.accessor === 'function' ? col.accessor(row) : (row as Record<string, unknown>)[col.accessor as string];
  return formatValue(raw, col.format);
}

export function exportToCSV<T>(data: T[], columns: ExportColumn<T>[], filename: string) {
  const headers = columns.map((c) => `"${c.header}"`).join(',');
  const rows = data.map((row) =>
    columns.map((col) => {
      const val = getValue(row, col);
      return `"${val.replace(/"/g, '""')}"`;
    }).join(',')
  );

  const csv = [headers, ...rows].join('\n');
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${filename}.csv`);
}

export async function exportToExcel<T>(data: T[], columns: ExportColumn<T>[], filename: string) {
  const XLSX = await import('xlsx');
  const wsData = [
    columns.map((c) => c.header),
    ...data.map((row) => columns.map((col) => getValue(row, col))),
  ];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  const colWidths = columns.map((col, i) => {
    const maxLen = Math.max(col.header.length, ...data.map((row) => getValue(row, col).length));
    return { wch: Math.min(Math.max(maxLen + 2, 10), 50) };
  });
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadJSON<T>(data: T[], filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `${filename}.json`);
}
