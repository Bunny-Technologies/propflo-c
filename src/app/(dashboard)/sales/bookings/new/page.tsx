'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const STEPS = ['Select Unit', 'Customer KYC', 'Cost Sheet', 'Payment Plan', 'Confirm'];

export default function NewBookingPage() {
  const [step, setStep] = useState(0);

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="New Booking" description="Create a new property booking" />

      <div className="flex items-center justify-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div className={cn('flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors',
              i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-blue-600 text-white' : 'border-2 border-gray-300 text-gray-400'
            )}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            {i < STEPS.length - 1 && <div className={cn('mx-2 h-0.5 w-12', i < step ? 'bg-emerald-500' : 'bg-gray-300')} />}
          </div>
        ))}
      </div>
      <div className="text-center text-sm font-medium">{STEPS[step]}</div>

      <div className="mx-auto max-w-2xl rounded-xl border bg-card p-6">
        {step === 0 && <div className="text-center py-8 text-muted-foreground">Select a unit from the inventory grid</div>}
        {step === 1 && (
          <div className="space-y-4">
            <div><label className="text-sm font-medium">Customer Name <span className="text-red-500">*</span></label><Input className="mt-1.5" placeholder="Full name" /></div>
            <div><label className="text-sm font-medium">Phone <span className="text-red-500">*</span></label><Input className="mt-1.5" placeholder="+91 98765 43210" /></div>
            <div><label className="text-sm font-medium">Email</label><Input className="mt-1.5" placeholder="email@example.com" type="email" /></div>
            <div><label className="text-sm font-medium">PAN</label><Input className="mt-1.5" placeholder="ABCDE1234F" /></div>
          </div>
        )}
        {step === 2 && <div className="text-center py-8 text-muted-foreground">Cost sheet will be auto-generated</div>}
        {step === 3 && <div className="text-center py-8 text-muted-foreground">Select a payment plan</div>}
        {step === 4 && <div className="text-center py-8 text-muted-foreground">Review and confirm booking</div>}
      </div>

      <div className="mx-auto max-w-2xl flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Back</Button>
        <Button onClick={() => setStep(s => Math.min(s + 1, STEPS.length - 1))}>{step === STEPS.length - 1 ? 'Create Booking' : 'Next'}</Button>
      </div>
    </div>
  );
}
