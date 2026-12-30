import type { ResumeDocument } from "@/features/document/types";
import { AtsFriendlyTemplate } from "./ats-friendly-template";
import { ModernProfessionalTemplate } from "./modern-professional-template";
import { MinimalClassicTemplate } from "./minimal-classic-template";
import { ExecutiveDarkTemplate } from "./executive-dark-template";

export function ResumePreview({ data }: { data: ResumeDocument }) {
  return (
    <div
      className="print-only-root mx-auto w-[210mm] min-h-[297mm] bg-white shadow-lg ring-1 ring-slate-200"
      aria-label="Resume A4 preview"
    >
      {data.templateType === "modern" ? (
        <ModernProfessionalTemplate data={data} />
      ) : data.templateType === "minimal" ? (
        <MinimalClassicTemplate data={data} />
      ) : data.templateType === "executive" ? (
        <ExecutiveDarkTemplate data={data} />
      ) : (
        <AtsFriendlyTemplate data={data} />
      )}
    </div>
  );
}
