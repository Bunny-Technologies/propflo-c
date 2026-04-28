'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageSquare, Pin, Send, ThumbsUp, Clock, RefreshCw } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  GENERAL: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
  COMPLAINT: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
  SUGGESTION: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  LOST_AND_FOUND: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
  RECOMMENDATION: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800',
  EVENT: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800',
};

interface Author {
  id: string;
  name: string | null;
  avatarUrl: string | null;
}

interface Reply {
  id: string;
  body: string;
  authorId: string;
  upvotes: number;
  createdAt: string;
  author: Author;
}

interface Discussion {
  id: string;
  title: string;
  body: string;
  category: string;
  authorId: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  author: Author;
  replies: Reply[];
}

function formatIST(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function authorInitial(name: string | null): string {
  return (name || '?').charAt(0).toUpperCase();
}

export default function DiscussionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [replyBody, setReplyBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDiscussion = useCallback(async () => {
    if (!id) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/community/discussions/${id}`);
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      const json = await res.json();
      setDiscussion(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDiscussion();
  }, [fetchDiscussion]);

  const handleReply = async () => {
    if (!replyBody.trim() || !id) return;
    setSubmitting(true);
    try {
      await fetch(`/api/community/discussions/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: replyBody.trim(), authorId: 'system' }),
      });
      setReplyBody('');
      toast.success('Reply posted');
      fetchDiscussion();
    } catch {
      toast.error('Failed to post reply');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Discussion" description="Discussion thread" />
        <EmptyState
          icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load discussion"
          description={error}
          action={<Button variant="outline" onClick={fetchDiscussion}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (notFound || !discussion) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
          message="Discussion not found"
          description="This discussion may have been removed."
          action={
            <Button variant="outline" onClick={() => router.push('/community/discussions')}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Discussions
            </Button>
          }
        />
      </div>
    );
  }

  const categoryClass = CATEGORY_COLORS[discussion.category] || CATEGORY_COLORS.GENERAL;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Discussion"
        action={
          <Button variant="outline" onClick={() => router.push('/community/discussions')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
        }
      />

      <div className="rounded-xl border bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
            {discussion.author.avatarUrl ? (
              <img
                src={discussion.author.avatarUrl}
                alt=""
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              authorInitial(discussion.author.name)
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {discussion.isPinned && <Pin className="h-4 w-4 text-amber-500 shrink-0" />}
              <h2 className="text-xl font-semibold">{discussion.title}</h2>
            </div>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${categoryClass}`}
              >
                {discussion.category.replace(/_/g, ' ')}
              </span>
              <span className="text-sm text-muted-foreground">
                {discussion.author.name || 'Anonymous'}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatIST(discussion.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="pl-16">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{discussion.body}</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">
          Replies ({discussion.replies.length})
        </h3>

        {discussion.replies.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white dark:bg-zinc-900 p-8 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              No replies yet. Be the first to respond!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {discussion.replies.map((reply) => (
              <div
                key={reply.id}
                className="rounded-xl border bg-white dark:bg-zinc-900 px-5 py-4"
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-sm font-semibold">
                    {reply.author.avatarUrl ? (
                      <img
                        src={reply.author.avatarUrl}
                        alt=""
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      authorInitial(reply.author.name)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">
                        {reply.author.name || 'Anonymous'}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatIST(reply.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap">
                      {reply.body}
                    </p>
                    {reply.upvotes > 0 && (
                      <span className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <ThumbsUp className="h-3 w-3" /> {reply.upvotes}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h4 className="text-sm font-semibold">Post a Reply</h4>
        <textarea
          placeholder="Write your reply…"
          value={replyBody}
          onChange={(e) => setReplyBody(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button onClick={handleReply} disabled={submitting || !replyBody.trim()}>
          <Send className="mr-2 h-4 w-4" />
          {submitting ? 'Posting…' : 'Post Reply'}
        </Button>
      </div>
    </div>
  );
}
