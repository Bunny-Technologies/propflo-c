'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProjectStore } from '@/stores/project-store';
import { Plus, Vote, Lock, X, ChevronDown, ChevronUp, Eye, EyeOff, RefreshCw } from 'lucide-react';

interface PollOption {
  id: string;
  text: string;
  voteCount: number | null;
}

interface Poll {
  id: string;
  question: string;
  description: string | null;
  isSecret: boolean;
  isActive: boolean;
  endsAt: string | null;
  createdAt: string;
  options: PollOption[];
  _count: { votes: number | null };
}

function formatIST(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function isSecretAndOpen(poll: Poll): boolean {
  return poll.isSecret && !!poll.endsAt && new Date(poll.endsAt) > new Date();
}

export default function PollsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [optionTexts, setOptionTexts] = useState(['', '']);
  const [isSecret, setIsSecret] = useState(false);
  const [endsAt, setEndsAt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pollsUrl = projectId ? `/api/community/polls?projectId=${projectId}` : null;
  const { data: pollsResponse, isLoading: loading, error, mutate } = useSWRFetch<{ data: Poll[] }>(pollsUrl);
  const polls = pollsResponse?.data ?? [];

  const handleCreate = async () => {
    const validOptions = optionTexts.filter((t) => t.trim());
    if (!question.trim() || validOptions.length < 2) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/community/polls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          description: description.trim() || null,
          isSecret,
          endsAt: endsAt ? new Date(endsAt).toISOString() : null,
          projectId,
          createdById: 'system',
          options: validOptions,
        }),
      });
      if (!res.ok) throw new Error('Failed to create poll');
      toast.success('Poll created');
      setQuestion(''); setDescription(''); setOptionTexts(['', '']);
      setIsSecret(false); setEndsAt(''); setShowForm(false);
      mutate();
    } catch {
      toast.error('Failed to create poll');
    } finally { setSubmitting(false); }
  };

  const addOption = () => setOptionTexts([...optionTexts, '']);
  const removeOption = (i: number) => {
    if (optionTexts.length <= 2) return;
    setOptionTexts(optionTexts.filter((_, idx) => idx !== i));
  };
  const setOptText = (i: number, val: string) => {
    const copy = [...optionTexts];
    copy[i] = val;
    setOptionTexts(copy);
  };

  if (!projectId) return <div className="p-6"><EmptyState icon={<Vote className="h-8 w-8 text-muted-foreground" />} message="Select a project" description="Choose a project to view polls." /></div>;
  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Polls & Surveys" description="Create polls and surveys for community feedback" />
        <EmptyState
          icon={<Vote className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load polls"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Polls & Surveys"
        description="Create polls and surveys for community feedback"
        action={<Button onClick={() => setShowForm(!showForm)}>{showForm ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Plus className="mr-2 h-4 w-4" />Create Poll</>}</Button>}
      />

      {showForm && (
        <div className="rounded-xl border bg-white dark:bg-zinc-900 p-6 space-y-4">
          <h3 className="font-semibold text-lg">New Poll</h3>
          <Input placeholder="Question *" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <Input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />

          <div className="space-y-2">
            <p className="text-sm font-medium">Options (min 2)</p>
            {optionTexts.map((txt, i) => (
              <div key={i} className="flex gap-2">
                <Input placeholder={`Option ${i + 1}`} value={txt} onChange={(e) => setOptText(i, e.target.value)} />
                {optionTexts.length > 2 && <Button variant="outline" size="sm" onClick={() => removeOption(i)}><X className="h-4 w-4" /></Button>}
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addOption}><Plus className="mr-1 h-3 w-3" />Add Option</Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isSecret} onChange={(e) => setIsSecret(e.target.checked)} className="rounded" />
              <Lock className="h-4 w-4 text-purple-600" /> Secret Ballot
            </label>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium whitespace-nowrap">Ends at:</label>
              <Input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="w-auto" />
            </div>
          </div>

          <Button onClick={handleCreate} disabled={submitting || !question.trim() || optionTexts.filter((t) => t.trim()).length < 2}>
            {submitting ? 'Creating…' : 'Create Poll'}
          </Button>
        </div>
      )}

      {polls.length === 0 ? (
        <EmptyState
          icon={<Vote className="h-8 w-8 text-muted-foreground" />}
          message="No polls or surveys"
          description="Create polls to gather community feedback and make informed decisions."
        />
      ) : (
        <div className="space-y-4">
          {polls.map((poll) => {
            const secretOpen = isSecretAndOpen(poll);
            const expanded = expandedId === poll.id;
            const totalVotes = secretOpen ? null : poll.options.reduce((sum, o) => sum + (o.voteCount ?? 0), 0);

            return (
              <div key={poll.id} className="rounded-xl border bg-white dark:bg-zinc-900 overflow-hidden">
                <button
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 transition-colors"
                  onClick={() => setExpandedId(expanded ? null : poll.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold truncate">{poll.question}</h3>
                      {poll.isSecret && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:text-purple-300">
                          <Lock className="h-3 w-3" /> Secret Ballot
                        </span>
                      )}
                      {!poll.isActive && (
                        <span className="inline-flex items-center rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-2.5 py-0.5 text-xs font-medium text-gray-500">Closed</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      {poll.endsAt && <span>Ends: {formatIST(poll.endsAt)}</span>}
                      {totalVotes !== null && <span>{totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>}
                      {secretOpen && (
                        <span className="flex items-center gap-1 text-purple-600">
                          <EyeOff className="h-3 w-3" /> Results hidden until deadline
                        </span>
                      )}
                    </div>
                  </div>
                  {expanded ? <ChevronUp className="h-5 w-5 text-muted-foreground shrink-0" /> : <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />}
                </button>

                {expanded && (
                  <div className="px-6 pb-5 pt-2 border-t space-y-3">
                    {poll.description && <p className="text-sm text-muted-foreground">{poll.description}</p>}

                    {secretOpen ? (
                      <div className="flex items-center gap-3 rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/50 px-4 py-3">
                        <EyeOff className="h-5 w-5 text-purple-600 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-purple-800 dark:text-purple-200">Secret Ballot — Results Hidden</p>
                          <p className="text-xs text-purple-600 dark:text-purple-400">Results will be revealed after {formatIST(poll.endsAt)}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {poll.options.map((opt) => {
                          const pct = totalVotes && totalVotes > 0 ? Math.round(((opt.voteCount ?? 0) / totalVotes) * 100) : 0;
                          return (
                            <div key={opt.id}>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span>{opt.text}</span>
                                <span className="text-muted-foreground font-medium">{opt.voteCount ?? 0} ({pct}%)</span>
                              </div>
                              <div className="h-2 rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
                                <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                        <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                          <Eye className="h-3 w-3" /> {totalVotes} total vote{totalVotes !== 1 ? 's' : ''}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
