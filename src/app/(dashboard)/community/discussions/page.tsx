'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProjectStore } from '@/stores/project-store';
import { Plus, MessageSquare, Pin, X, Clock, MessageCircle, RefreshCw } from 'lucide-react';
import Image from 'next/image';

const CATEGORIES = [
  'GENERAL', 'COMPLAINT', 'SUGGESTION', 'LOST_AND_FOUND', 'RECOMMENDATION', 'EVENT',
] as const;

type Category = (typeof CATEGORIES)[number];

interface Author {
  id: string;
  name: string | null;
  avatarUrl: string | null;
}

interface Discussion {
  id: string;
  title: string;
  body: string;
  category: Category;
  authorId: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  lastActivity: string;
  author: Author;
  _count: { replies: number };
}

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

function authorInitial(name: string | null): string {
  return (name || '?').charAt(0).toUpperCase();
}

const CATEGORY_COLORS: Record<Category, string> = {
  GENERAL: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
  COMPLAINT: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
  SUGGESTION: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  LOST_AND_FOUND: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
  RECOMMENDATION: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800',
  EVENT: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800',
};

export default function DiscussionsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const router = useRouter();
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<Category>('GENERAL');
  const [submitting, setSubmitting] = useState(false);

  const discussionsUrl = projectId ? (() => {
    const params = new URLSearchParams({ projectId });
    if (categoryFilter) params.set('category', categoryFilter);
    return `/api/community/discussions?${params}`;
  })() : null;
  const { data: discussionsResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: Discussion[] }>(discussionsUrl);
  const discussions = discussionsResponse?.data ?? [];

  const handleCreate = async () => {
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/community/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          category,
          projectId,
          authorId: 'system',
        }),
      });
      if (!res.ok) throw new Error('Failed to create discussion');
      toast.success('Discussion posted');
      setTitle(''); setBody(''); setCategory('GENERAL'); setShowForm(false);
      mutate();
    } catch {
      toast.error('Failed to post discussion');
    } finally { setSubmitting(false); }
  };

  if (!projectId) return <div className="p-6"><EmptyState icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />} message="Select a project" description="Choose a project to view discussions." /></div>;
  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Discussions" description="Community discussion forums and threads" />
        <EmptyState
          icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load discussions"
          description={error?.message || 'Failed to load discussions'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Discussions"
        description="Community discussion forums and threads"
        action={
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Plus className="mr-2 h-4 w-4" />New Discussion</>}
          </Button>
        }
      />

      {showForm && (
        <div className="rounded-xl border bg-white dark:bg-zinc-900 p-6 space-y-4">
          <h3 className="font-semibold text-lg">New Discussion</h3>
          <Input placeholder="Title *" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea
            placeholder="Write your discussion… *"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="flex items-center gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <Button onClick={handleCreate} disabled={submitting || !title.trim() || !body.trim()}>
              {submitting ? 'Posting…' : 'Post Discussion'}
            </Button>
          </div>
        </div>
      )}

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

      {discussions.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
          message="No discussions started"
          description="Start a discussion thread for community members to share ideas and feedback."
        />
      ) : (
        <div className="space-y-3">
          {discussions.map((d) => (
            <button
              key={d.id}
              onClick={() => router.push(`/community/discussions/${d.id}`)}
              className="w-full text-left rounded-xl border bg-white dark:bg-zinc-900 px-5 py-4 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold mt-0.5">
                  {d.author.avatarUrl ? (
                    <Image src={d.author.avatarUrl} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                  ) : authorInitial(d.author.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {d.isPinned && <Pin className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                    <h3 className="font-semibold truncate">{d.title}</h3>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[d.category]}`}>
                      {d.category.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{d.body}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{d.author.name || 'Anonymous'}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />{d._count.replies} replies</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(d.lastActivity)}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
