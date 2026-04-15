export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 dark:from-zinc-950 dark:via-zinc-950 dark:to-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1a365d] text-white font-bold text-2xl shadow-lg shadow-blue-900/20">N</div>
          <h1 className="mt-5 text-[28px] font-semibold tracking-tight text-gray-900 dark:text-white">Neev</h1>
          <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">The foundation of your real estate business</p>
        </div>
        {children}
      </div>
    </div>
  );
}
