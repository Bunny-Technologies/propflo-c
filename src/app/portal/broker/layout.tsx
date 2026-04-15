import type { ReactNode } from 'react';

export const metadata = {
  title: 'Broker Portal | Neev',
};

export default function BrokerPortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b px-4 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-[#1a365d] flex items-center justify-center">
            <span className="text-white text-sm font-bold">N</span>
          </div>
          <div>
            <span className="text-lg font-semibold tracking-tight">
              {process.env.NEXT_PUBLIC_APP_NAME || 'Neev'}
            </span>
            <span className="ml-2 text-xs text-muted-foreground font-medium bg-muted px-2 py-0.5 rounded-full">
              Broker Portal
            </span>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
      <footer className="text-center text-xs text-gray-400 py-6 border-t">
        Powered by {process.env.NEXT_PUBLIC_APP_NAME || 'Neev'}
      </footer>
    </div>
  );
}
