'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';

interface PortalData {
  booking: {
    id: string;
    bookingNumber: string;
    customerName: string;
    status: string;
    agreementValue: string;
    totalValue: string;
  };
  unit: {
    unitNumber: string;
    floor: number;
    bhk: string | null;
    superArea: number | null;
    facing: string | null;
    towerName: string;
  };
  project: {
    id: string;
    name: string;
    status: string;
    type: string;
    logoUrl: string | null;
  };
  milestones: {
    id: string;
    name: string;
    amount: string;
    paidAmount: string;
    status: string;
    dueDate: string | null;
    sortOrder: number;
  }[];
  progressPercent: number;
}

const STATUS_COLORS: Record<string, string> = {
  PAID: 'bg-emerald-500',
  PARTIALLY_PAID: 'bg-amber-500',
  DUE: 'bg-red-500',
  OVERDUE: 'bg-red-600',
  UPCOMING: 'bg-gray-300 dark:bg-gray-600',
};

function MilestoneBar({ milestone }: { milestone: PortalData['milestones'][number] }) {
  const amount = Number(milestone.amount);
  const paid = Number(milestone.paidAmount);
  const pct = amount > 0 ? Math.min(100, Math.round((paid / amount) * 100)) : 0;
  const color = STATUS_COLORS[milestone.status] || 'bg-gray-300';

  return (
    <div className="rounded-lg border bg-white dark:bg-gray-900 p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{milestone.name}</span>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            milestone.status === 'PAID'
              ? 'bg-emerald-100 text-emerald-700'
              : milestone.status === 'OVERDUE' || milestone.status === 'DUE'
                ? 'bg-red-100 text-red-700'
                : milestone.status === 'PARTIALLY_PAID'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-gray-100 text-gray-600'
          }`}
        >
          {milestone.status.replace(/_/g, ' ')}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          {formatINR(BigInt(paid))} / {formatINR(BigInt(amount))}
        </span>
        {milestone.dueDate && <span>Due: {formatIST(milestone.dueDate)}</span>}
      </div>
      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function CustomerPortalPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/portal/${bookingId}`);
        if (res.status === 404) {
          setError('Booking not found. Please check your link.');
          return;
        }
        if (!res.ok) throw new Error('Failed to load');
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 mx-auto rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          <p className="text-sm text-gray-500">Loading your portal…</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2 max-w-sm">
          <div className="text-4xl">🏠</div>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            {error || 'Unable to load booking'}
          </h2>
          <p className="text-sm text-gray-500">
            If this issue persists, contact your property developer.
          </p>
        </div>
      </div>
    );
  }

  const { booking, unit, project, milestones, progressPercent } = data;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="rounded-xl bg-white dark:bg-gray-900 border p-6">
        <p className="text-sm text-gray-500">Welcome,</p>
        <h1 className="text-2xl font-semibold mt-1">{booking.customerName}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {project.name} · Booking {booking.bookingNumber}
        </p>
      </div>

      {/* Unit details */}
      <div className="rounded-xl bg-white dark:bg-gray-900 border p-6 space-y-4">
        <h2 className="text-lg font-semibold">Unit Details</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-500 block">Unit</span>
            <span className="font-medium">{unit.unitNumber}</span>
          </div>
          <div>
            <span className="text-gray-500 block">Tower</span>
            <span className="font-medium">{unit.towerName}</span>
          </div>
          <div>
            <span className="text-gray-500 block">Floor</span>
            <span className="font-medium">{unit.floor}</span>
          </div>
          {unit.bhk && (
            <div>
              <span className="text-gray-500 block">Type</span>
              <span className="font-medium">{unit.bhk.replace(/_/g, ' ')}</span>
            </div>
          )}
          {unit.superArea && (
            <div>
              <span className="text-gray-500 block">Super Area</span>
              <span className="font-medium">{unit.superArea} sq ft</span>
            </div>
          )}
          {unit.facing && (
            <div>
              <span className="text-gray-500 block">Facing</span>
              <span className="font-medium">{unit.facing.replace(/_/g, ' ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Construction progress */}
      <div className="rounded-xl bg-white dark:bg-gray-900 border p-6 space-y-4">
        <h2 className="text-lg font-semibold">Construction Progress</h2>
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 flex-shrink-0">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-gray-200 dark:text-gray-700"
              />
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray={`${progressPercent} ${100 - progressPercent}`}
                strokeLinecap="round"
                className="text-blue-600"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
              {progressPercent}%
            </span>
          </div>
          <div className="text-sm text-gray-500">
            <p>
              Total Value:{' '}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {formatINR(BigInt(booking.totalValue))}
              </span>
            </p>
            <p className="mt-1">
              Status:{' '}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {booking.status.replace(/_/g, ' ')}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Payment milestones */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Payment Milestones</h2>
        {milestones.length === 0 ? (
          <div className="rounded-lg border bg-white dark:bg-gray-900 p-6 text-center text-sm text-gray-500">
            No payment milestones configured yet.
          </div>
        ) : (
          <div className="space-y-3">
            {milestones.map((m) => (
              <MilestoneBar key={m.id} milestone={m} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
