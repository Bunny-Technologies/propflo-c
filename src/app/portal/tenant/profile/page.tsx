'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Loader2, User, Phone, Mail, MapPin, FileText } from 'lucide-react';

interface TenantData {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string | null;
  phone: string;
  gstin: string | null;
  pan: string | null;
  address: string | null;
  projectId: string;
}

export default function TenantProfilePage() {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantData | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('portal_tenant');
    if (stored) setTenant(JSON.parse(stored));
    else router.push('/portal/tenant/login');
  }, [router]);

  if (!tenant) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  const fields: { icon: typeof Building2; label: string; value: string | null }[] = [
    { icon: Building2, label: 'Company Name', value: tenant.companyName },
    { icon: User, label: 'Contact Person', value: tenant.contactPerson },
    { icon: Mail, label: 'Email', value: tenant.email },
    { icon: Phone, label: 'Phone', value: tenant.phone },
    { icon: FileText, label: 'GSTIN', value: tenant.gstin },
    { icon: FileText, label: 'PAN', value: tenant.pan },
    { icon: MapPin, label: 'Address', value: tenant.address },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Company Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Your registered company details</p>
      </div>

      <div className="bg-white rounded-xl border">
        <div className="px-6 py-5 border-b flex items-center gap-4">
          <div className="flex items-center justify-center h-14 w-14 rounded-xl bg-blue-50 text-blue-600">
            <Building2 className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{tenant.companyName}</h2>
            <p className="text-sm text-gray-500">{tenant.contactPerson}</p>
          </div>
        </div>

        <div className="divide-y">
          {fields.map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.label} className="px-6 py-4 flex items-center gap-4">
                <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gray-50">
                  <Icon className="h-4 w-4 text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500">{field.label}</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {field.value ?? '—'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl border border-dashed p-6 text-center">
        <p className="text-sm text-gray-500">
          To update your company details, please contact your property manager.
        </p>
      </div>
    </div>
  );
}
