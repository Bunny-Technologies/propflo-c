import { formatINR, formatCompactINR } from '@/utils/format-currency';
import { cn } from '@/lib/utils';

interface MoneyDisplayProps {
  amount: bigint | number;
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
  className?: string;
}

export function MoneyDisplay({ amount, size = 'md', compact = false, className }: MoneyDisplayProps) {
  const formatted = compact ? formatCompactINR(amount) : formatINR(amount);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg font-semibold',
  };

  return (
    <span className={cn('tabular-nums', sizeClasses[size], className)}>
      {formatted}
    </span>
  );
}
