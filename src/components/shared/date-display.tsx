import { formatIST, formatISTWithTime, timeAgo } from '@/utils/format-date';
import { cn } from '@/lib/utils';

interface DateDisplayProps {
  date: Date | string;
  showTime?: boolean;
  relative?: boolean;
  className?: string;
}

export function DateDisplay({ date, showTime = false, relative = false, className }: DateDisplayProps) {
  if (relative) {
    return <span className={cn('text-sm text-muted-foreground', className)}>{timeAgo(date)}</span>;
  }
  const formatted = showTime ? formatISTWithTime(date) : formatIST(date);
  return <span className={cn('text-sm', className)}>{formatted}</span>;
}
