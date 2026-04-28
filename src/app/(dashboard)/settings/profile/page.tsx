'use client';

import { useAuthStore } from '@/stores/auth-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { UserCog, Mail, Shield, User } from 'lucide-react';

export default function ProfileSettingsPage() {
  const { user, loaded } = useAuthStore();

  if (!loaded) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Profile Settings" description="Your personal information and preferences" />
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Profile Settings" description="Your personal information and preferences" />
        <EmptyState
          icon={<UserCog className="h-8 w-8 text-muted-foreground" />}
          message="Not signed in"
          description="Sign in to view and manage your profile settings."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Profile Settings" description="Your personal information and preferences" />

      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex flex-col items-center border-b border-gray-100 p-8 dark:border-slate-700">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">{user.name}</h2>
            <div className="mt-2">
              <StatusBadge status={user.role} />
            </div>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-slate-700">
            <div className="flex items-center gap-4 px-6 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Full Name</p>
                <p className="text-sm text-gray-900 dark:text-white">{user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 px-6 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950">
                <Mail className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Email Address</p>
                <p className="text-sm text-gray-900 dark:text-white">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 px-6 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950">
                <Shield className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Role</p>
                <p className="text-sm text-gray-900 dark:text-white">{user.role.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
