'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import {
  Ticket,
  Clock,
  User,
  MapPin,
  Tag,
  AlertTriangle,
  ArrowLeft,
  Send,
} from 'lucide-react';
import Link from 'next/link';

export default function TicketDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [comment, setComment] = useState('');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/facilities/helpdesk">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={`Ticket ${id}`}
          description="Helpdesk ticket details and conversation"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left panel: Subject, description, comments */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-lg border p-6">
            <div className="flex items-start gap-3">
              <Ticket className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <h2 className="text-lg font-semibold">Ticket Subject</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  No ticket data loaded. This detail view will display the full
                  ticket subject and description once connected to the API.
                </p>
              </div>
            </div>
          </div>

          {/* Comments timeline */}
          <div className="rounded-lg border p-6 space-y-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Activity
            </h3>

            <div className="flex min-h-[120px] flex-col items-center justify-center text-center text-sm text-muted-foreground">
              <Clock className="h-6 w-6 mb-2" />
              No activity yet for this ticket.
            </div>

            {/* Add comment box */}
            <div className="border-t pt-4">
              <label
                htmlFor="comment"
                className="text-sm font-medium block mb-2"
              >
                Add a comment
              </label>
              <textarea
                id="comment"
                rows={3}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Type your comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <div className="flex justify-end mt-2">
                <Button size="sm" disabled={!comment.trim()}>
                  <Send className="mr-2 h-4 w-4" />
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel: Status, priority, assignee, SLA, category, location */}
        <div className="space-y-4">
          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Details
            </h3>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Status</span>
                <span className="ml-auto inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                  OPEN
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Priority</span>
                <span className="ml-auto inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                  MEDIUM
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Assigned to</span>
                <span className="ml-auto text-xs">Unassigned</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">SLA Due</span>
                <span className="ml-auto text-xs">&mdash;</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Classification
            </h3>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Category</span>
                <span className="ml-auto text-xs">&mdash;</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Location</span>
                <span className="ml-auto text-xs">&mdash;</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
