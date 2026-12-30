import Link from "next/link";
import { FileText } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
          <FileText className="h-5 w-5" />
        </span>
        <span>
          CVbuild<span className="text-primary">.ai</span>
        </span>
      </Link>

      <div className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        </div>
        {children}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          {footer}
        </div>
      </div>
    </div>
  );
}
