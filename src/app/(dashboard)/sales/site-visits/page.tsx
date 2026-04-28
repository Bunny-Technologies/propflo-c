'use client';

import { PageHeader } from '@/components/shared/page-header';
import { useProjectStore } from '@/stores/project-store';
import { MapPin, ArrowRight, CalendarCheck } from 'lucide-react';
import Link from 'next/link';

export default function SiteVisitsPage() {
  const { currentProjectId } = useProjectStore();

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Site Visits"
        description="Schedule and track site visits"
      />

      <div className="rounded-xl border border-gray-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col items-center text-center max-w-lg mx-auto space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950">
            <CalendarCheck className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>

          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            Site visits are tracked per lead
          </h2>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Each site visit is associated with a specific lead. To view, schedule, or
            manage site visits, open an individual lead page from the Leads section.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={currentProjectId ? `/sales/leads?projectId=${currentProjectId}` : '/sales/leads'}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <MapPin className="h-4 w-4" />
              Go to Leads
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-dashed border-gray-200 bg-gray-50/50 p-5 dark:border-slate-600 dark:bg-slate-800/50">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">How site visits work</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
              Site visits are created from a lead&apos;s detail page
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
              Each visit records the scheduled date, actual visit date, and feedback
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
              Visits are linked to the assigned sales agent and channel partner
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
              Track visit outcomes: interested, not interested, follow-up needed
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
