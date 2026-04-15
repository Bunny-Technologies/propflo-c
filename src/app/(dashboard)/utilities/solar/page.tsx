'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Sun } from 'lucide-react';

export default function SolarEnergyPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Solar Energy"
        description="Track solar panel generation and grid export"
      />
      <EmptyState
        icon={<Sun className="h-8 w-8 text-muted-foreground" />}
        message="No solar data available"
        description="Solar energy generation and consumption data will appear here once configured."
      />
    </div>
  );
}
