'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { formatPhone } from '@/utils/format-phone';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Phone, Mail, Calendar, User, MessageSquare, StickyNote, Send, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface Activity {
  id: string;
  type: string;
  title: string;
  description: string | null;
  createdAt: string;
  user?: { name: string } | null;
}

const ACTIVITY_ICONS: Record<string, { icon: string; color: string }> = {
  CALL: { icon: '📞', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  EMAIL: { icon: '📧', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  SMS: { icon: '💬', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400' },
  WHATSAPP: { icon: '💬', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  MEETING: { icon: '🤝', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  NOTE: { icon: '📝', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  SITE_VISIT: { icon: '🏠', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  DOCUMENT: { icon: '📄', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
};

const WHATSAPP_TEMPLATES = [
  { label: 'Share brochure', template: 'Hi {name}, thanks for your interest! Here\'s the brochure for our project: ' },
  { label: 'Follow up visit', template: 'Hi {name}, it was great meeting you at our site. Would you like to discuss next steps?' },
  { label: 'Payment reminder', template: 'Hi {name}, a gentle reminder about your booking payment. Let me know if you need any help.' },
  { label: 'Schedule visit', template: 'Hi {name}, I\'d love to show you our project. When would be a good time for a site visit?' },
];

export default function LeadDetailPage() {
  const { id } = useParams();
  const [lead, setLead] = useState<Record<string, unknown> | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  const fetchLead = useCallback(async () => {
    try {
      const [leadRes, actRes] = await Promise.all([
        fetch(`/api/sales/leads/${id}`),
        fetch(`/api/sales/leads/${id}/activities`),
      ]);
      if (leadRes.ok) setLead(await leadRes.json());
      if (actRes.ok) {
        const actJson = await actRes.json();
        setActivities(Array.isArray(actJson) ? actJson : actJson.data ?? []);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchLead(); }, [fetchLead]);

  const logActivity = async (type: string, title: string, description?: string) => {
    try {
      const res = await fetch(`/api/sales/leads/${id}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, title, description: description ?? '' }),
      });
      if (res.ok) {
        toast.success('Activity logged');
        fetchLead();
      }
    } catch {
      toast.error('Failed to log activity');
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setSavingNote(true);
    await logActivity('NOTE', 'Note added', noteText.trim());
    setNoteText('');
    setSavingNote(false);
  };

  const openWhatsApp = (template: string) => {
    const phone = (lead?.phone as string || '').replace(/[^0-9]/g, '');
    const cleanPhone = phone.startsWith('91') ? phone : `91${phone}`;
    const name = lead?.name as string || '';
    const message = template.replace('{name}', name);
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
    logActivity('WHATSAPP', `WhatsApp: ${message.slice(0, 50)}...`);
    setShowWhatsApp(false);
  };

  const handleCall = () => {
    const phone = lead?.phone as string || '';
    window.open(`tel:${phone}`);
    logActivity('CALL', `Called ${lead?.name}`);
  };

  if (loading) return <PageSkeleton />;
  if (!lead) return <div className="p-6"><p>Lead not found</p></div>;

  const leadPhone = lead.phone as string;
  const leadName = lead.name as string;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title={leadName}
        description={`Lead #${(lead.id as string).slice(-6)}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline">Edit</Button>
            <Button>Schedule Visit</Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Contact Information</h3>
              {/* Quick action buttons */}
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={handleCall} title="Call">
                  <Phone className="h-4 w-4 text-blue-600" />
                </Button>
                <div className="relative">
                  <Button size="sm" variant="ghost" onClick={() => setShowWhatsApp(!showWhatsApp)} title="WhatsApp">
                    <MessageSquare className="h-4 w-4 text-green-600" />
                  </Button>
                  {showWhatsApp && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowWhatsApp(false)} />
                      <div className="absolute right-0 top-10 z-50 w-64 rounded-lg border bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                        <p className="px-2 py-1 text-xs font-medium text-muted-foreground">WhatsApp Templates</p>
                        {WHATSAPP_TEMPLATES.map((t) => (
                          <button
                            key={t.label}
                            onClick={() => openWhatsApp(t.template)}
                            className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-muted"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-green-500 shrink-0" />
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                {lead.email ? (
                  <Button size="sm" variant="ghost" onClick={() => window.open(`mailto:${String(lead.email)}`)} title="Email">
                    <Mail className="h-4 w-4 text-purple-600" />
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{formatPhone(leadPhone)}</span>
              </div>
              {lead.email ? (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{String(lead.email)}</span>
                </div>
              ) : null}
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Created {formatIST(String(lead.createdAt))}</span>
              </div>
              {lead.assignedTo ? (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{String((lead.assignedTo as Record<string, string>).name)}</span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Quick Note */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-medium mb-3">Quick Note</h3>
            <div className="flex gap-2">
              <Input
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note about this lead..."
                onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
              />
              <Button onClick={handleAddNote} disabled={savingNote || !noteText.trim()} size="sm">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Activity Timeline / Communication History */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-medium mb-4">Communication History</h3>
            {activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-sm text-muted-foreground">
                <Clock className="h-8 w-8 mb-2 opacity-50" />
                <p>No activities yet</p>
                <p className="text-xs mt-1">Log a call, note, or WhatsApp to get started</p>
              </div>
            ) : (
              <div className="space-y-0">
                {activities.map((activity, idx) => {
                  const config = ACTIVITY_ICONS[activity.type] ?? { icon: '→', color: 'bg-gray-100 text-gray-700' };
                  let timeAgo = '';
                  try { timeAgo = formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true }); } catch { /* silent */ }

                  return (
                    <div key={activity.id} className="flex gap-3 py-3 border-b last:border-0 border-gray-50 dark:border-slate-700/50">
                      <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm', config.color)}>
                        {config.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{activity.type}</span>
                          <span className="text-[11px] text-muted-foreground">{timeAgo}</span>
                        </div>
                        <p className="text-sm font-medium mt-0.5">{activity.title}</p>
                        {activity.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{activity.description}</p>
                        )}
                        {activity.user?.name && (
                          <p className="text-[11px] text-muted-foreground mt-1">by {activity.user.name}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <StatusBadge status={lead.status as string} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Source</span>
              <span className="text-sm font-medium">{lead.source as string}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Score</span>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${lead.score as number}%` }} />
                </div>
                <span className="text-sm font-medium">{lead.score as number}/100</span>
              </div>
            </div>
            {lead.budget ? (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Budget</span>
                <span className="text-sm font-medium">₹{Number(lead.budget).toLocaleString('en-IN')}</span>
              </div>
            ) : null}
            {lead.interestedBHK ? (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Interested BHK</span>
                <span className="text-sm font-medium">{String(lead.interestedBHK).replace('_', ' ')}</span>
              </div>
            ) : null}
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl border bg-card p-5">
            <h3 className="text-sm font-medium mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={handleCall}>
                <Phone className="h-4 w-4 text-blue-600" /> Log a Call
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={() => setShowWhatsApp(true)}>
                <MessageSquare className="h-4 w-4 text-green-600" /> Send WhatsApp
              </Button>
              {lead.email ? (
                <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={() => window.open(`mailto:${String(lead.email)}`)}>
                  <Mail className="h-4 w-4 text-purple-600" /> Send Email
                </Button>
              ) : null}
              <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={() => logActivity('NOTE', 'Quick note')}>
                <StickyNote className="h-4 w-4 text-amber-600" /> Add Note
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
