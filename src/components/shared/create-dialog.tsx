'use client';

import { ReactNode, useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CreateDialogFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'currency'
  | 'date'
  | 'datetime-local'
  | 'select'
  | 'tel'
  | 'email'
  | 'checkbox';

export interface CreateDialogField {
  name: string;
  label: string;
  type: CreateDialogFieldType;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  defaultValue?: string | number | boolean;
  helperText?: string;
  span?: 1 | 2;
  rows?: number;
  step?: string;
  min?: string;
  max?: string;
  hidden?: boolean;
}

export interface CreateDialogProps {
  trigger: ReactNode;
  title: string;
  description?: string;
  fields: CreateDialogField[];
  endpoint: string;
  method?: 'POST' | 'PUT' | 'PATCH';
  buildPayload?: (form: Record<string, string>) => Record<string, unknown> | null;
  validate?: (form: Record<string, string>) => string | null;
  successMessage?: string;
  submitLabel?: string;
  onSuccess?: (created: unknown) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClass: Record<NonNullable<CreateDialogProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl',
};

function buildDefaultState(fields: CreateDialogField[]): Record<string, string> {
  const init: Record<string, string> = {};
  for (const f of fields) {
    if (f.defaultValue !== undefined && f.defaultValue !== null) {
      init[f.name] = String(f.defaultValue);
    } else if (f.type === 'checkbox') {
      init[f.name] = 'false';
    } else {
      init[f.name] = '';
    }
  }
  return init;
}

export function CreateDialog({
  trigger,
  title,
  description,
  fields,
  endpoint,
  method = 'POST',
  buildPayload,
  validate,
  successMessage,
  submitLabel = 'Create',
  onSuccess,
  disabled = false,
  size = 'md',
}: CreateDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>(() => buildDefaultState(fields));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setForm(buildDefaultState(fields));
    setError(null);
  };

  const close = () => {
    setOpen(false);
    setTimeout(reset, 200);
  };

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    for (const f of fields) {
      if (f.required && !form[f.name]?.trim()) {
        setError(`${f.label} is required`);
        return;
      }
    }

    if (validate) {
      const v = validate(form);
      if (v) {
        setError(v);
        return;
      }
    }

    let payload: Record<string, unknown>;
    if (buildPayload) {
      const built = buildPayload(form);
      if (built === null) return;
      payload = built;
    } else {
      payload = { ...form };
    }

    setSubmitting(true);
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
          const json = await res.json();
          message = json?.error || json?.message || message;
        } catch {
          /* ignore parse errors */
        }
        setError(message);
        toast.error(message);
        return;
      }

      let created: unknown = null;
      try {
        created = await res.json();
      } catch {
        /* ignore parse errors */
      }

      toast.success(successMessage || `${title} successful`);
      close();
      onSuccess?.(created);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <span
        onClick={() => {
          if (!disabled) setOpen(true);
        }}
        className={cn('inline-flex', disabled && 'pointer-events-none opacity-50')}
      >
        {trigger}
      </span>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
          onClick={close}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'w-full rounded-lg border bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900 my-8',
              sizeClass[size],
            )}
          >
            <div className="flex items-start justify-between border-b border-gray-100 dark:border-slate-700 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
                {description && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-6 py-5">
              {fields.filter((f) => !f.hidden).map((field) => (
                <FieldRow
                  key={field.name}
                  field={field}
                  value={form[field.name] ?? ''}
                  onChange={(v) => handleChange(field.name, v)}
                />
              ))}
            </div>

            {error && (
              <div className="mx-6 mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-slate-700 px-6 py-4">
              <Button type="button" variant="outline" onClick={close} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving…' : submitLabel}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function FieldRow({
  field,
  value,
  onChange,
}: {
  field: CreateDialogField;
  value: string;
  onChange: (v: string) => void;
}) {
  const labelEl = (
    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
      {field.label}
      {field.required && <span className="ml-1 text-red-500">*</span>}
    </label>
  );

  const helperEl = field.helperText ? (
    <p className="text-[11px] text-gray-500 dark:text-gray-400">{field.helperText}</p>
  ) : null;

  let input: ReactNode;

  if (field.type === 'textarea') {
    input = (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        rows={field.rows ?? 3}
        className="flex w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white transition-colors placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]/20 focus-visible:border-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:placeholder:text-gray-500 dark:focus-visible:ring-blue-400/20 dark:focus-visible:border-blue-400"
      />
    );
  } else if (field.type === 'select') {
    input = (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-11 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]/20 focus-visible:border-[var(--ring)] dark:border-slate-600 dark:bg-slate-800 dark:text-gray-100 dark:focus-visible:border-blue-400"
      >
        <option value="">{field.placeholder ?? `Select ${field.label}…`}</option>
        {(field.options ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'checkbox') {
    input = (
      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <input
          type="checkbox"
          checked={value === 'true'}
          onChange={(e) => onChange(e.target.checked ? 'true' : 'false')}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        {field.placeholder ?? field.label}
      </label>
    );
  } else {
    input = (
      <Input
        type={field.type === 'currency' ? 'number' : field.type}
        step={field.step ?? (field.type === 'currency' ? '0.01' : field.type === 'number' ? 'any' : undefined)}
        min={field.min}
        max={field.max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
      />
    );
  }

  return (
    <div className={cn('space-y-1.5', field.span === 2 && 'sm:col-span-2')}>
      {field.type !== 'checkbox' && labelEl}
      {input}
      {helperEl}
    </div>
  );
}
