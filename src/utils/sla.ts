import { addHours } from 'date-fns';

const SLA_HOURS = {
  URGENT: 2,
  HIGH: 4,
  MEDIUM: 24,
  LOW: 48,
} as const;

export function calculateSlaDue(priority: keyof typeof SLA_HOURS): Date {
  return addHours(new Date(), SLA_HOURS[priority]);
}

export function isSlaBreached(slaDueAt: Date): boolean {
  return new Date() > slaDueAt;
}

export function getSlaRemainingMs(slaDueAt: Date): number {
  return slaDueAt.getTime() - Date.now();
}

export function formatSlaRemaining(slaDueAt: Date): string {
  const ms = getSlaRemainingMs(slaDueAt);
  if (ms <= 0) return 'Breached';
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
