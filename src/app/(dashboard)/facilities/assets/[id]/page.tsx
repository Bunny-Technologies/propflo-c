'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { formatINR } from '@/utils/format-currency';
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlertTriangle, Wrench, Calendar, DollarSign, MapPin } from 'lucide-react';

interface MaintenanceLog {
  id: string;
  type: string;
  description: string;
  cost: string;
  performedBy: string;
  performedDate: string;
  nextDueDate: string | null;
  remarks: string | null;
}

interface AssetDetail {
  id: string;
  name: string;
  assetCode: string | null;
  category: string;
  status: string;
  location: string | null;
  make: string | null;
  model: string | null;
  serialNumber: string | null;
  purchaseDate: string | null;
  purchaseCost: string | null;
  warrantyExpiry: string | null;
  lastServiceDate: string | null;
  nextServiceDate: string | null;
  amcVendor: string | null;
  amcStartDate: string | null;
  amcEndDate: string | null;
  amcCost: string | null;
  maintenanceLogs: MaintenanceLog[];
}

function formatIST(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function daysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [asset, setAsset] = useState<AssetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAsset() {
      try {
        const res = await fetch(`/api/facilities/assets/${id}`);
        if (!res.ok) {
          setError(res.status === 404 ? 'Asset not found' : 'Failed to load asset');
          return;
        }
        const data: AssetDetail = await res.json();
        setAsset(data);
      } catch {
        setError('Failed to load asset');
      } finally {
        setLoading(false);
      }
    }
    fetchAsset();
  }, [id]);

  if (loading) return <PageSkeleton />;

  if (error || !asset) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Wrench className="h-8 w-8 text-muted-foreground" />}
          message={error ?? 'Asset not found'}
          action={<Button variant="outline" onClick={() => router.back()}>Go Back</Button>}
        />
      </div>
    );
  }

  const amcDaysLeft = daysUntil(asset.amcEndDate);
  const amcExpiringSoon = amcDaysLeft !== null && amcDaysLeft >= 0 && amcDaysLeft <= 30;
  const amcExpired = amcDaysLeft !== null && amcDaysLeft < 0;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title={asset.name}
        description={asset.assetCode ? `Code: ${asset.assetCode}` : undefined}
        action={
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />Back
          </Button>
        }
      />

      {/* AMC Expiry Alert */}
      {amcExpiringSoon && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            AMC expires in {amcDaysLeft} day{amcDaysLeft !== 1 ? 's' : ''} — renew soon to avoid service gaps.
          </p>
        </div>
      )}
      {amcExpired && (
        <div className="flex items-center gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800 dark:border-red-700 dark:bg-red-950 dark:text-red-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            AMC expired {Math.abs(amcDaysLeft!)} day{Math.abs(amcDaysLeft!) !== 1 ? 's' : ''} ago.
          </p>
        </div>
      )}

      {/* Asset Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border p-5 space-y-4">
          <h2 className="text-lg font-semibold">Asset Details</h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <dt className="text-muted-foreground">Category</dt>
            <dd className="font-medium">{asset.category.replace(/_/g, ' ')}</dd>

            <dt className="text-muted-foreground">Status</dt>
            <dd><StatusBadge status={asset.status} /></dd>

            {asset.location && (
              <>
                <dt className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Location</dt>
                <dd className="font-medium">{asset.location}</dd>
              </>
            )}

            {asset.make && (
              <>
                <dt className="text-muted-foreground">Make</dt>
                <dd className="font-medium">{asset.make}</dd>
              </>
            )}

            {asset.model && (
              <>
                <dt className="text-muted-foreground">Model</dt>
                <dd className="font-medium">{asset.model}</dd>
              </>
            )}

            {asset.serialNumber && (
              <>
                <dt className="text-muted-foreground">Serial No.</dt>
                <dd className="font-medium">{asset.serialNumber}</dd>
              </>
            )}

            {asset.purchaseDate && (
              <>
                <dt className="text-muted-foreground">Purchase Date</dt>
                <dd className="font-medium">{formatIST(asset.purchaseDate)}</dd>
              </>
            )}

            {asset.purchaseCost && (
              <>
                <dt className="text-muted-foreground flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" />Purchase Cost</dt>
                <dd className="font-medium">{formatINR(BigInt(asset.purchaseCost))}</dd>
              </>
            )}

            {asset.warrantyExpiry && (
              <>
                <dt className="text-muted-foreground">Warranty Expiry</dt>
                <dd className="font-medium">{formatIST(asset.warrantyExpiry)}</dd>
              </>
            )}
          </dl>
        </div>

        {/* AMC Section */}
        <div className="rounded-xl border p-5 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5" />AMC Details
          </h2>
          {asset.amcVendor ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <dt className="text-muted-foreground">Vendor</dt>
              <dd className="font-medium">{asset.amcVendor}</dd>

              <dt className="text-muted-foreground">Start Date</dt>
              <dd className="font-medium">{formatIST(asset.amcStartDate)}</dd>

              <dt className="text-muted-foreground">End Date</dt>
              <dd className="font-medium">{formatIST(asset.amcEndDate)}</dd>

              {asset.amcCost && (
                <>
                  <dt className="text-muted-foreground">AMC Cost</dt>
                  <dd className="font-medium">{formatINR(BigInt(asset.amcCost))}</dd>
                </>
              )}

              {amcDaysLeft !== null && amcDaysLeft >= 0 && (
                <>
                  <dt className="text-muted-foreground">Days Remaining</dt>
                  <dd>
                    <StatusBadge status={amcDaysLeft <= 30 ? 'URGENT' : 'ACTIVE'} className="text-xs" />
                    <span className="ml-2 font-medium">{amcDaysLeft} days</span>
                  </dd>
                </>
              )}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">No AMC configured for this asset.</p>
          )}
        </div>
      </div>

      {/* Maintenance History */}
      <div className="rounded-xl border p-5 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Wrench className="h-5 w-5" />Maintenance History
        </h2>
        {asset.maintenanceLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No maintenance records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Type</th>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Description</th>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Performed By</th>
                  <th className="px-3 py-2 text-right font-medium text-muted-foreground">Cost</th>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Next Due</th>
                </tr>
              </thead>
              <tbody>
                {asset.maintenanceLogs.map((log) => (
                  <tr key={log.id} className="border-b last:border-b-0">
                    <td className="px-3 py-2 whitespace-nowrap">{formatIST(log.performedDate)}</td>
                    <td className="px-3 py-2"><StatusBadge status={log.type} /></td>
                    <td className="px-3 py-2 max-w-[200px] truncate">{log.description}</td>
                    <td className="px-3 py-2">{log.performedBy}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">{formatINR(BigInt(log.cost))}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{formatIST(log.nextDueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
