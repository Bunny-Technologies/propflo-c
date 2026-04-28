'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Check, Loader2 } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const STEPS = ['Select Unit', 'Customer KYC', 'Cost Sheet', 'Payment Plan', 'Confirm'];

const kycSchema = z.object({
  customerName: z.string().min(2, 'Name is required (min 2 chars)'),
  phone: z.string().regex(/^\+?91\d{10}$/, 'Enter valid Indian phone (+91XXXXXXXXXX)'),
  email: z.string().email('Enter a valid email').or(z.literal('')).optional(),
  pan: z.string().regex(/^[A-Z]{5}\d{4}[A-Z]$/, 'Enter valid PAN (ABCDE1234F)').or(z.literal('')).optional(),
  aadhaar: z.string().regex(/^\d{12}$/, 'Enter valid 12-digit Aadhaar').or(z.literal('')).optional(),
  address: z.string().optional(),
});

type KYCFormData = z.infer<typeof kycSchema>;

export default function NewBookingPage() {
  const [step, setStep] = useState(0);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const projectId = useProjectStore((s) => s.currentProjectId);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    getValues,
  } = useForm<KYCFormData>({
    resolver: zodResolver(kycSchema),
    mode: 'onBlur',
    defaultValues: { customerName: '', phone: '+91', email: '', pan: '', aadhaar: '', address: '' },
  });

  const onKYCSubmit = (data: KYCFormData) => {
    setStep(2);
  };

  const handleCreateBooking = async () => {
    if (!projectId || !selectedUnitId) return;
    setSubmitting(true);
    try {
      const kyc = getValues();
      const res = await fetch('/api/sales/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          unitId: selectedUnitId,
          customerName: kyc.customerName,
          customerPhone: kyc.phone,
          customerEmail: kyc.email || undefined,
          pan: kyc.pan || undefined,
          aadhaar: kyc.aadhaar || undefined,
          address: kyc.address || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to create booking');
        return;
      }
      toast.success('Booking created successfully');
      router.push('/sales/bookings');
    } catch {
      toast.error('Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return !!selectedUnitId;
    if (step === 1) return isValid;
    return true;
  };

  const handleNext = () => {
    if (step === 1) {
      handleSubmit(onKYCSubmit)();
      return;
    }
    if (step === STEPS.length - 1) {
      handleCreateBooking();
      return;
    }
    setStep((s) => s + 1);
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="New Booking" description="Create a new property booking" />

      <div className="flex items-center justify-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors',
                i < step ? 'bg-emerald-500 text-white' :
                i === step ? 'bg-blue-600 text-white' :
                'border-2 border-gray-300 text-gray-400'
              )}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('mx-2 h-0.5 w-12', i < step ? 'bg-emerald-500' : 'bg-gray-300')} />
            )}
          </div>
        ))}
      </div>
      <div className="text-center text-sm font-medium">{STEPS[step]}</div>

      <div className="mx-auto max-w-2xl rounded-xl border bg-card p-6">
        {step === 0 && (
          <div className="space-y-4">
            <p className="text-center text-muted-foreground">
              Select a unit from the inventory grid or enter Unit ID
            </p>
            <Input
              placeholder="Enter Unit ID (e.g. MBA-G01)"
              value={selectedUnitId || ''}
              onChange={(e) => setSelectedUnitId(e.target.value || null)}
            />
          </div>
        )}

        {step === 1 && (
          <form className="space-y-4" onSubmit={handleSubmit(onKYCSubmit)}>
            <div>
              <label htmlFor="customerName" className="text-sm font-medium">
                Customer Name <span className="text-red-500">*</span>
              </label>
              <Input id="customerName" className="mt-1.5" placeholder="Full name" {...register('customerName')} />
              {errors.customerName && <p className="mt-1 text-xs text-red-500">{errors.customerName.message}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="text-sm font-medium">
                Phone <span className="text-red-500">*</span>
              </label>
              <Input id="phone" className="mt-1.5" placeholder="+91XXXXXXXXXX" {...register('phone')} />
              {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <Input id="email" className="mt-1.5" placeholder="email@example.com" type="email" {...register('email')} />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="pan" className="text-sm font-medium">PAN</label>
                <Input id="pan" className="mt-1.5" placeholder="ABCDE1234F" {...register('pan')} />
                {errors.pan && <p className="mt-1 text-xs text-red-500">{errors.pan.message}</p>}
              </div>
              <div>
                <label htmlFor="aadhaar" className="text-sm font-medium">Aadhaar</label>
                <Input id="aadhaar" className="mt-1.5" placeholder="123456789012" {...register('aadhaar')} />
                {errors.aadhaar && <p className="mt-1 text-xs text-red-500">{errors.aadhaar.message}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="address" className="text-sm font-medium">Address</label>
              <Input id="address" className="mt-1.5" placeholder="Correspondence address" {...register('address')} />
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="text-center py-8 text-muted-foreground">
            Cost sheet will be auto-generated based on unit pricing and applicable charges.
          </div>
        )}
        {step === 3 && (
          <div className="text-center py-8 text-muted-foreground">
            Select a payment plan — Construction-linked, time-based, or custom milestones.
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4 py-4">
            <h3 className="font-semibold text-center">Review Booking Details</h3>
            <div className="rounded-lg border p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Unit</span><span className="font-medium">{selectedUnitId}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span className="font-medium">{getValues('customerName')}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium">{getValues('phone')}</span></div>
              {getValues('email') && <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{getValues('email')}</span></div>}
              {getValues('pan') && <div className="flex justify-between"><span className="text-muted-foreground">PAN</span><span>{getValues('pan')}</span></div>}
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto max-w-2xl flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </Button>
        <Button onClick={handleNext} disabled={!canProceed() || submitting}>
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {step === STEPS.length - 1 ? 'Create Booking' : 'Next'}
        </Button>
      </div>
    </div>
  );
}
