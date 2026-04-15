import { format, parseISO, isValid } from 'date-fns';

function safeParse(date: Date | string | null | undefined): Date | null {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? d : null;
}

export function formatIST(date: Date | string | null | undefined): string {
  const d = safeParse(date);
  if (!d) return '—';
  return format(d, 'dd MMM yyyy');
}

export function formatISTWithTime(date: Date | string | null | undefined): string {
  const d = safeParse(date);
  if (!d) return '—';
  return format(d, 'dd MMM yyyy, h:mm a');
}

export function timeAgo(date: Date | string | null | undefined): string {
  const d = safeParse(date);
  if (!d) return '—';
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function formatDateRange(start: Date | string | null | undefined, end: Date | string | null | undefined): string {
  return `${formatIST(start)} — ${formatIST(end)}`;
}
