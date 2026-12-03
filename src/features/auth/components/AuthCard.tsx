import type { ReactNode } from "react";

interface AuthCardProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function AuthCard({ icon, title, subtitle, footer, children }: AuthCardProps) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-border-subtle bg-bg-surface p-6 shadow-2xl shadow-black/30 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/25">
            {icon}
          </div>
          <h1 className="text-xl font-extrabold text-text-primary">{title}</h1>
          <p className="mt-1 text-xs text-text-secondary">{subtitle}</p>
        </div>

        {children}

        {footer && <div className="mt-6 text-center text-xs text-text-secondary">{footer}</div>}
      </div>
    </div>
  );
}