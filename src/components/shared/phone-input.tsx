'use client';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
}

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ value = '', onChange, error, className, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.startsWith('91') && val.length > 2) val = val.slice(2);
      if (val.length > 10) val = val.slice(0, 10);
      onChange?.(`+91${val}`);
    };

    const displayValue = value.startsWith('+91') ? value.slice(3) : value.replace(/\D/g, '');

    return (
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className="text-sm text-muted-foreground">+91</span>
        </div>
        <Input
          ref={ref}
          type="tel"
          value={displayValue}
          onChange={handleChange}
          className={cn('pl-12', error && 'border-red-500', className)}
          maxLength={10}
          placeholder="98765 43210"
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);
PhoneInput.displayName = 'PhoneInput';
