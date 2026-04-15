'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCashSessionStore } from '@/stores/cash-session-store';
import PinEntryModal from '@/components/cash/pin-entry-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/shared/page-header';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

const APPROVAL_THRESHOLD = 100_000;

const TRANSACTION_TYPES = [
  { value: 'CASH_IN', label: 'Cash In' },
  { value: 'CASH_OUT', label: 'Cash Out' },
  { value: 'TRANSFER_TO_BANK', label: 'Bank Deposit' },
  { value: 'TRANSFER_FROM_BANK', label: 'Bank Withdrawal' },
] as const;

const CATEGORIES = [
  { value: 'CONTRACTOR_ADVANCE', label: 'Contractor Advance' },
  { value: 'CONTRACTOR_PAYMENT', label: 'Contractor Payment' },
  { value: 'SITE_PETTY_CASH', label: 'Site Petty Cash' },
  { value: 'CUSTOMER_TOKEN', label: 'Customer Token' },
  { value: 'CUSTOMER_BOOKING', label: 'Customer Booking' },
  { value: 'LAND_PAYMENT', label: 'Land Payment' },
  { value: 'LAND_BROKERAGE', label: 'Land Brokerage' },
  { value: 'MATERIAL_PURCHASE', label: 'Material Purchase' },
  { value: 'LABOUR_PAYMENT', label: 'Labour Payment' },
  { value: 'GOVERNMENT_FEES', label: 'Government Fees' },
  { value: 'OFFICE_EXPENSE', label: 'Office Expense' },
  { value: 'BANK_DEPOSIT', label: 'Bank Deposit' },
  { value: 'BANK_WITHDRAWAL', label: 'Bank Withdrawal' },
  { value: 'OTHER', label: 'Other' },
] as const;

interface Project {
  id: string;
  name: string;
}

export default function NewCashEntryPage() {
  const router = useRouter();
  const { isVerified, isExpired } = useCashSessionStore();
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);

  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [type, setType] = useState<string>('CASH_OUT');
  const [category, setCategory] = useState<string>('');
  const [partyName, setPartyName] = useState('');
  const [partyPhone, setPartyPhone] = useState('');
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [witnessName, setWitnessName] = useState('');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isVerified || isExpired()) {
      setShowPin(true);
    }
  }, [isVerified, isExpired]);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.data) setProjects(data.data);
        else if (Array.isArray(data)) setProjects(data);
      })
      .catch(() => {});
  }, []);

  const amountRupees = parseFloat(amount) || 0;
  const showApprovalWarning = amountRupees > APPROVAL_THRESHOLD;

  const validate = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    if (!transactionDate) errors.transactionDate = 'Date is required';
    if (!type) errors.type = 'Transaction type is required';
    if (!category) errors.category = 'Category is required';
    if (!partyName.trim()) errors.partyName = 'Party name is required';
    if (!amount || amountRupees <= 0) errors.amount = 'Enter a valid amount';
    if (!description.trim()) errors.description = 'Description is required';
    if (description.trim().length < 10)
      errors.description = 'Description must be at least 10 characters';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }, [transactionDate, type, category, partyName, amount, amountRupees, description]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;
      setSubmitting(true);
      setError(null);

      try {
        const res = await fetch('/api/cash/ledger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionDate,
            type,
            category,
            partyName: partyName.trim(),
            partyPhone: partyPhone.trim() || undefined,
            projectId: projectId || undefined,
            amount: amountRupees,
            description: description.trim(),
            reference: reference.trim() || undefined,
            witnessName: witnessName.trim() || undefined,
            notes: notes.trim() || undefined,
          }),
        });

        if (res.ok) {
          router.push('/cash');
        } else {
          const data = await res.json();
          setError(data.error || 'Failed to create entry');
        }
      } catch {
        setError('Network error. Please try again.');
      }
      setSubmitting(false);
    },
    [
      validate, transactionDate, type, category, partyName,
      partyPhone, projectId, amountRupees, description,
      reference, witnessName, notes, router,
    ],
  );

  if (!isVerified) {
    return <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/cash"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      <PageHeader
        title="New Cash Entry"
        description="Record a new cash transaction"
      />

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border bg-white p-6 dark:bg-gray-900 dark:border-gray-800 space-y-5">
          {/* Transaction Date */}
          <FieldGroup label="Transaction Date" error={fieldErrors.transactionDate}>
            <Input
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
            />
          </FieldGroup>

          {/* Type */}
          <FieldGroup label="Transaction Type" error={fieldErrors.type}>
            <div className="flex flex-wrap gap-3">
              {TRANSACTION_TYPES.map((t) => (
                <label
                  key={t.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                    type === t.value
                      ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-600'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="type"
                    value={t.value}
                    checked={type === t.value}
                    onChange={(e) => setType(e.target.value)}
                    className="sr-only"
                  />
                  {t.label}
                </label>
              ))}
            </div>
          </FieldGroup>

          {/* Category */}
          <FieldGroup label="Category" error={fieldErrors.category}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Select category...</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </FieldGroup>

          {/* Party Name */}
          <FieldGroup label="Party Name" error={fieldErrors.partyName}>
            <Input
              placeholder="Enter party name"
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
            />
          </FieldGroup>

          {/* Party Phone */}
          <FieldGroup label="Party Phone" optional>
            <Input
              placeholder="+91 98765 43210"
              value={partyPhone}
              onChange={(e) => setPartyPhone(e.target.value)}
            />
          </FieldGroup>

          {/* Project */}
          <FieldGroup label="Project" optional>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            >
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </FieldGroup>

          {/* Amount */}
          <FieldGroup label="Amount" error={fieldErrors.amount}>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">
                ₹
              </span>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8"
              />
            </div>
            {showApprovalWarning && (
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                This entry will require MD approval (amount exceeds ₹1,00,000)
              </div>
            )}
          </FieldGroup>

          {/* Description */}
          <FieldGroup label="Description" error={fieldErrors.description}>
            <textarea
              placeholder="Describe the transaction (min 10 characters)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </FieldGroup>

          {/* Reference */}
          <FieldGroup label="Reference" optional>
            <Input
              placeholder="Receipt number, voucher ID, etc."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </FieldGroup>

          {/* Witness */}
          <FieldGroup label="Witness Name" optional>
            <Input
              placeholder="Name of witness (if any)"
              value={witnessName}
              onChange={(e) => setWitnessName(e.target.value)}
            />
          </FieldGroup>

          {/* Notes */}
          <FieldGroup label="Private Notes" optional>
            <textarea
              placeholder="Internal notes (not shown in reports)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </FieldGroup>
        </div>

        <div className="flex justify-end gap-3">
          <Link href="/cash">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Entry'}
          </Button>
        </div>
      </form>

      <PinEntryModal open={showPin} onClose={() => setShowPin(false)} />
    </div>
  );
}

function FieldGroup({
  label,
  error,
  optional,
  children,
}: {
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {optional && (
          <span className="ml-1 text-xs text-gray-400">(optional)</span>
        )}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
