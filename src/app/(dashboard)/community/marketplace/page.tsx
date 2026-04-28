'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { formatINR } from '@/utils/format-currency';
import { Plus, ShoppingBag, Heart, Clock, RefreshCw } from 'lucide-react';

const CATEGORIES = [
  'FURNITURE', 'ELECTRONICS', 'VEHICLE', 'BOOKS', 'CLOTHING', 'SERVICES', 'RENTAL', 'OTHER',
] as const;

type ClassifiedCategory = (typeof CATEGORIES)[number];

interface Seller {
  id: string;
  name: string | null;
  avatarUrl: string | null;
}

interface Classified {
  id: string;
  title: string;
  description: string;
  price: string;
  category: ClassifiedCategory;
  photoUrls: string[];
  status: string;
  expiresAt: string | null;
  createdAt: string;
  seller: Seller;
}

const CATEGORY_COLORS: Record<ClassifiedCategory, string> = {
  FURNITURE: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
  ELECTRONICS: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
  VEHICLE: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800',
  BOOKS: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  CLOTHING: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800',
  SERVICES: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800',
  RENTAL: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800',
  OTHER: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export default function MarketplacePage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const userId = useAuthStore((s) => s.user?.id);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [interested, setInterested] = useState<Set<string>>(new Set());

  const marketplaceUrl = projectId
    ? `/api/community/marketplace?projectId=${projectId}${categoryFilter ? `&category=${categoryFilter}` : ''}`
    : null;
  const { data: marketplaceResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: Classified[] }>(marketplaceUrl);
  const classifieds = marketplaceResponse?.data ?? [];

  const toggleInterested = (id: string) => {
    setInterested((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const postClassifiedAction = projectId && userId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Post New</Button>}
      title="Post Classified"
      description="List an item for sale or rent in the community marketplace"
      submitLabel="Post classified"
      successMessage="Classified posted"
      endpoint="/api/community/marketplace"
      onSuccess={() => mutate()}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, span: 2, placeholder: 'e.g. 3-seater sofa' },
        { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2, rows: 4 },
        { name: 'price', label: 'Price (₹)', type: 'currency', required: true, helperText: 'Enter 0 for "Free / Best offer"' },
        { name: 'category', label: 'Category', type: 'select', required: true, defaultValue: 'OTHER', options: CATEGORIES.map((c) => ({ value: c, label: c.replace(/_/g, ' ') })) },
      ]}
      buildPayload={(form) => ({
        projectId,
        sellerId: userId,
        title: form.title.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price || '0'),
        category: form.category || 'OTHER',
      })}
    />
  ) : null;

  if (!projectId) return <div className="p-6"><EmptyState icon={<ShoppingBag className="h-8 w-8 text-muted-foreground" />} message="Select a project" description="Choose a project to browse the marketplace." /></div>;
  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Marketplace" description="Buy, sell, and trade within your community" action={postClassifiedAction} />
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load classifieds"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Marketplace"
        description="Buy, sell, and trade within your community"
        action={postClassifiedAction}
      />

      <div className="flex items-center gap-3">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {classifieds.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8 text-muted-foreground" />}
          message="No classifieds yet"
          description="Post items for sale or browse community listings."
          action={postClassifiedAction ?? undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classifieds.map((item) => (
            <div key={item.id} className="rounded-xl border bg-white dark:bg-zinc-900 overflow-hidden flex flex-col">
              <div className="p-5 flex-1 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold line-clamp-2">{item.title}</h3>
                  <StatusBadge status={item.status} />
                </div>

                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatINR(BigInt(item.price))}</p>

                <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>

                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[item.category]}`}>
                  {item.category.replace(/_/g, ' ')}
                </span>

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                  <span>{item.seller.name || 'Anonymous'}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(item.createdAt)}</span>
                </div>
              </div>

              <div className="px-5 pb-4">
                <Button
                  variant={interested.has(item.id) ? 'default' : 'outline'}
                  size="sm"
                  className="w-full"
                  onClick={() => toggleInterested(item.id)}
                >
                  <Heart className={`mr-2 h-4 w-4 ${interested.has(item.id) ? 'fill-current' : ''}`} />
                  {interested.has(item.id) ? 'Interested!' : 'Interested'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
