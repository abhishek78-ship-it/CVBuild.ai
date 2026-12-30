import Link from "next/link";
import { FileX2 } from "lucide-react";
import { getFullDocumentById } from "@/features/document/server";
import { ResumePreview } from "@/components/resume-templates/resume-preview";
import { PrintButton } from "@/components/resume-templates/print-button";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function PublicPreviewPage({
  params,
}: {
  params: Promise<{ documentId: string }>;
}) {
  const { documentId } = await params;
  const doc = await getFullDocumentById(documentId, { requirePublic: true });

  if (!doc) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <FileX2 className="h-12 w-12 text-slate-400" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Not found</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          This resume is private, has been moved to trash, or does not exist.
        </p>
        <Link href="/" className="mt-6">
          <Button variant="outline">Go to CVbuild.ai</Button>
        </Link>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-200/80 py-6 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-between gap-4 rounded-xl border border-border bg-white px-4 py-3 shadow-xs">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {doc.title}
          </p>
          <p className="text-xs text-muted-foreground">
            Read-only shared resume · CVbuild.ai
          </p>
        </div>
        <PrintButton label="Download PDF" />
      </div>

      <div className="overflow-x-auto px-4 print:overflow-visible print:px-0">
        <ResumePreview data={doc} />
      </div>
    </div>
  );
}
