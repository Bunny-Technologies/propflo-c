'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import {
  MessageSquare,
  Pin,
  Send,
  ArrowLeft,
  Plus,
  Eye,
  AlertTriangle,
  RefreshCw,
  X,
} from 'lucide-react';

interface BroadcastAuthor {
  id: string;
  name: string;
  email: string;
}

interface BroadcastItem {
  id: string;
  title: string;
  body: string;
  isPinned: boolean;
  createdAt: string;
  author: BroadcastAuthor;
  _count: { replies: number; reads: number };
}

interface ReplyItem {
  id: string;
  body: string;
  createdAt: string;
  author: BroadcastAuthor;
}

interface BroadcastDetail {
  id: string;
  title: string;
  body: string;
  isPinned: boolean;
  createdAt: string;
  author: BroadcastAuthor;
  replies: ReplyItem[];
  _count: { reads: number };
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export default function BroadcastChatPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [residentCount, setResidentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<BroadcastDetail | null>(null);
  const [detailResidentCount, setDetailResidentCount] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formPinned, setFormPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [replyBody, setReplyBody] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);

  const fetchBroadcasts = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/community/broadcasts?projectId=${projectId}`
      );
      if (!res.ok) throw new Error('Failed to fetch broadcasts');
      const json = await res.json();
      setBroadcasts(json.broadcasts);
      setResidentCount(json.residentCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const fetchDetail = useCallback(async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/community/broadcasts/${id}`);
      if (!res.ok) throw new Error('Failed to fetch broadcast');
      const json = await res.json();
      setDetail(json.broadcast);
      setDetailResidentCount(json.residentCount);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBroadcasts();
  }, [fetchBroadcasts]);

  useEffect(() => {
    if (selectedId) fetchDetail(selectedId);
  }, [selectedId, fetchDetail]);

  const handleCreateBroadcast = async () => {
    if (!projectId || !formTitle.trim() || !formBody.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/community/broadcasts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          authorId: 'current-user',
          title: formTitle.trim(),
          body: formBody.trim(),
          isPinned: formPinned,
        }),
      });
      if (!res.ok) throw new Error('Failed to create broadcast');
      setFormTitle('');
      setFormBody('');
      setFormPinned(false);
      setShowForm(false);
      await fetchBroadcasts();
    } catch {
      // handled by UI
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async () => {
    if (!selectedId || !replyBody.trim()) return;
    setReplySubmitting(true);
    try {
      const res = await fetch(`/api/community/broadcasts/${selectedId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: 'current-user',
          body: replyBody.trim(),
        }),
      });
      if (!res.ok) throw new Error('Failed to send reply');
      setReplyBody('');
      await fetchDetail(selectedId);
    } catch {
      // handled by UI
    } finally {
      setReplySubmitting(false);
    }
  };

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view broadcasts."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Community Chat"
          description="Broadcast messages and announcements"
        />
        <EmptyState
          icon={<AlertTriangle className="h-8 w-8 text-red-500" />}
          message="Failed to load broadcasts"
          description={error}
          action={
            <Button variant="outline" onClick={fetchBroadcasts}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  if (selectedId && detail) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedId(null);
              setDetail(null);
            }}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">{detail.title}</h2>
            <p className="text-xs text-muted-foreground">
              by {detail.author.name} · {formatRelativeTime(detail.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="h-3.5 w-3.5" />
            Seen by {detail._count.reads} of {detailResidentCount}
          </div>
        </div>

        {/* Original message */}
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm whitespace-pre-wrap">{detail.body}</p>
        </div>

        {/* Replies */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            Replies ({detail.replies.length})
          </h3>
          {detail.replies.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No replies yet
            </p>
          ) : (
            <div className="space-y-2">
              {detail.replies.map((reply) => (
                <div
                  key={reply.id}
                  className="rounded-lg border bg-muted/30 p-3"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">
                      {reply.author.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatRelativeTime(reply.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{reply.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reply form */}
        <div className="flex gap-2 pt-2 border-t">
          <input
            type="text"
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Type a reply…"
            className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleReply();
              }
            }}
          />
          <Button
            size="sm"
            onClick={handleReply}
            disabled={replySubmitting || !replyBody.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  if (selectedId && detailLoading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Community Chat"
        description="Broadcast messages and announcements"
        action={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Broadcast
          </Button>
        }
      />

      {/* New Broadcast Form */}
      {showForm && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">New Broadcast</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowForm(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <input
            type="text"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="Title"
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <textarea
            value={formBody}
            onChange={(e) => setFormBody(e.target.value)}
            placeholder="Write your announcement…"
            rows={4}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={formPinned}
                onChange={(e) => setFormPinned(e.target.checked)}
                className="rounded border-gray-300"
              />
              <Pin className="h-3.5 w-3.5 text-muted-foreground" />
              Pin this message
            </label>
            <Button
              onClick={handleCreateBroadcast}
              disabled={
                submitting || !formTitle.trim() || !formBody.trim()
              }
            >
              {submitting ? 'Posting…' : 'Post Broadcast'}
            </Button>
          </div>
        </div>
      )}

      {/* Broadcast List */}
      {broadcasts.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-8 w-8 text-muted-foreground" />}
          message="No broadcasts yet"
          description="Post announcements to keep residents informed."
        />
      ) : (
        <div className="space-y-2">
          {broadcasts.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedId(b.id)}
              className="w-full text-left rounded-lg border bg-card p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {b.isPinned && (
                      <Pin className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                    )}
                    <span className="font-medium text-sm truncate">
                      {b.title}
                    </span>
                    <span className="text-[11px] text-muted-foreground flex-shrink-0">
                      {formatRelativeTime(b.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {b.body}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[11px] text-muted-foreground">
                      by {b.author.name}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MessageSquare className="h-3 w-3" />
                      {b._count.replies}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Eye className="h-3 w-3" />
                      {b._count.reads} / {residentCount}
                    </span>
                    {b.isPinned && (
                      <StatusBadge status="PINNED" />
                    )}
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
