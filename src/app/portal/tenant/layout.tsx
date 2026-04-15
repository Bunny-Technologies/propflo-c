'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Building2, LogOut } from 'lucide-react';

interface TenantData {
  id: string;
  companyName: string;
  contactPerson: string;
}

export default function TenantPortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tenant, setTenant] = useState<TenantData | null>(null);

  const isLoginPage = pathname === '/portal/tenant/login';

  useEffect(() => {
    if (isLoginPage) return;
    const stored = localStorage.getItem('portal_tenant');
    if (stored) {
      setTenant(JSON.parse(stored));
    } else {
      router.push('/portal/tenant/login');
    }
  }, [isLoginPage, router]);

  const handleLogout = () => {
    localStorage.removeItem('portal_tenant');
    router.push('/portal/tenant/login');
  };

  if (isLoginPage) {
    return <div className="min-h-screen bg-gray-50">{children}</div>;
  }

  const navLinks = [
    { href: '/portal/tenant/dashboard', label: 'Dashboard' },
    { href: '/portal/tenant/invoices', label: 'Invoices' },
    { href: '/portal/tenant/payments', label: 'Payments' },
    { href: '/portal/tenant/tickets', label: 'Support' },
    { href: '/portal/tenant/profile', label: 'Profile' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-blue-600 text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Tenant Portal</p>
                {tenant && (
                  <p className="text-xs text-gray-500">{tenant.companyName}</p>
                )}
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {tenant && (
                <span className="text-sm text-gray-600 hidden sm:block">{tenant.contactPerson}</span>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          <nav className="md:hidden flex gap-1 pb-3 overflow-x-auto">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  pathname === link.href
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
