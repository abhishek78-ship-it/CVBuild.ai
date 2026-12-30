"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  Loader2,
  PenLine,
  Printer,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonalInfoForm, SummaryForm } from "@/components/forms/personal-info-form";
import { ExperienceForm } from "@/components/forms/experience-form";
import { EducationForm } from "@/components/forms/education-form";
import { SkillsForm } from "@/components/forms/skills-form";
import { ProjectsForm } from "@/components/forms/projects-form";
import { CertificationsForm } from "@/components/forms/certifications-form";
import { AchievementsForm } from "@/components/forms/achievements-form";
import { PositionsForm } from "@/components/forms/positions-form";
import { LanguagesForm } from "@/components/forms/languages-form";
import { ResumePreview } from "@/components/resume-templates/resume-preview";
import { ShareDialog } from "@/components/editor/share-dialog";
import {
  TEMPLATE_OPTIONS,
  THEME_COLORS,
  type ResumeDocument,
  type TemplateType,
} from "@/features/document/types";
import { cn } from "@/lib/utils";

type SaveStatus = "idle" | "saving" | "saved" | "error";
type ZoomLevel = "50" | "75" | "100" | "fit";

const SECTION_TABS = [
  { id: "personal", label: "Personal" },
  { id: "summary", label: "Summary" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Certifications" },
  { id: "achievements", label: "Achievements" },
  { id: "positions", label: "Positions" },
  { id: "languages", label: "Languages" },
] as const;

type SectionId = (typeof SECTION_TABS)[number]["id"];

export function EditorClient({ documentId }: { documentId: string }) {
  const queryClient = useQueryClient();
  const [doc, setDoc] = useState<ResumeDocument | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>("personal");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [zoom, setZoom] = useState<ZoomLevel>("fit");
  const [shareOpen, setShareOpen] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHydratedRef = useRef(false);

  const { data, isLoading, isError, error } = useQuery<{
    document: ResumeDocument;
  }>({
    queryKey: ["document", documentId],
    queryFn: async () => {
      const res = await fetch(`/api/document/${documentId}`);
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? "Resume not found.");
      }
      return res.json() as Promise<{ document: ResumeDocument }>;
    },
  });

  useEffect(() => {
    if (data?.document && !isHydratedRef.current) {
      setDoc(data.document);
      isHydratedRef.current = true;
    }
  }, [data]);

  const persistDocument = async (next: ResumeDocument) => {
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/document/update/${documentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: next.title.trim() || "Untitled Resume",
          status: next.status,
          templateType: next.templateType,
          themeColor: next.themeColor,
          isPublic: next.isPublic,
          personalInfo: next.personalInfo,
          experience: next.experience,
          education: next.education,
          skills: next.skills,
          projects: next.projects,
          certifications: next.certifications,
          achievements: next.achievements,
          positions: next.positions,
          languages: next.languages,
        }),
      });
      if (!res.ok) {
        setSaveStatus("error");
        return;
      }
      setSaveStatus("saved");
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
    } catch {
      setSaveStatus("error");
    }
  };

  const applyChange = (updater: (prev: ResumeDocument) => ResumeDocument) => {
    setDoc((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      setSaveStatus("saving");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        void persistDocument(next);
      }, 1000);
      return next;
    });
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading resume editor...
      </div>
    );
  }

  if (isError || !doc) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
        <h2 className="mt-2 font-semibold text-red-900">Resume unavailable</h2>
        <p className="mt-1 text-sm text-red-700">
          {error instanceof Error ? error.message : "Could not load resume."}
        </p>
        <Link href="/dashboard" className="mt-4 inline-block">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Editor Toolbar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-border bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" aria-label="Back to dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <Input
            value={doc.title}
            onChange={(e) =>
              applyChange((prev) => ({ ...prev, title: e.target.value }))
            }
            className="h-9 max-w-xs border-transparent bg-transparent font-semibold hover:border-border focus-visible:border-ring focus-visible:bg-white"
            aria-label="Resume title"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Save status indicator */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              saveStatus === "saving" && "bg-blue-50 text-blue-700",
              saveStatus === "saved" && "bg-emerald-50 text-emerald-700",
              saveStatus === "error" && "bg-red-50 text-red-700",
              saveStatus === "idle" && "bg-slate-100 text-slate-600"
            )}
          >
            {saveStatus === "saving" ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Saving...
              </>
            ) : saveStatus === "saved" ? (
              <>
                <Check className="h-3 w-3" />
                Saved
              </>
            ) : saveStatus === "error" ? (
              <>
                <AlertCircle className="h-3 w-3" />
                Save failed
              </>
            ) : (
              "Ready"
            )}
          </span>

          {/* Draft / Completed switch */}
          <select
            value={doc.status}
            onChange={(e) =>
              applyChange((prev) => ({
                ...prev,
                status: e.target.value as "draft" | "completed",
              }))
            }
            className="h-9 rounded-md border border-input bg-white px-2.5 text-xs font-medium text-foreground"
            aria-label="Resume status"
          >
            <option value="draft">Draft</option>
            <option value="completed">Completed</option>
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShareOpen(true)}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Design toolbar: Template, Color, Zoom */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-3 py-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Template
            </span>
            <select
              value={doc.templateType}
              onChange={(e) =>
                applyChange((prev) => ({
                  ...prev,
                  templateType: e.target.value as TemplateType,
                }))
              }
              className="h-8 rounded-md border border-input bg-white px-2 text-xs font-medium"
              aria-label="Resume template"
            >
              {TEMPLATE_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Color
            </span>
            {THEME_COLORS.map((color) => (
              <button
                key={color.value}
                type="button"
                title={color.name}
                aria-label={`Theme color ${color.name}`}
                onClick={() =>
                  applyChange((prev) => ({ ...prev, themeColor: color.value }))
                }
                className={cn(
                  "h-5 w-5 rounded-full border transition-transform cursor-pointer",
                  doc.themeColor === color.value
                    ? "scale-110 ring-2 ring-slate-900 ring-offset-1"
                    : "border-white/70 hover:scale-105"
                )}
                style={{ backgroundColor: color.value }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Zoom
          </span>
          {(["50", "75", "100", "fit"] as ZoomLevel[]).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setZoom(level)}
              className={cn(
                "rounded px-2 py-1 text-xs font-medium cursor-pointer",
                zoom === level
                  ? "bg-accent text-accent-foreground"
                  : "text-slate-600 hover:bg-secondary"
              )}
            >
              {level === "fit" ? "Fit" : `${level}%`}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Edit / Preview toggle */}
      <div className="no-print flex rounded-lg bg-slate-200/70 p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("edit")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium cursor-pointer",
            mobilePane === "edit"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600"
          )}
        >
          <PenLine className="h-4 w-4" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium cursor-pointer",
            mobilePane === "preview"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600"
          )}
        >
          <Eye className="h-4 w-4" />
          Preview
        </button>
      </div>

      {/* Split Screen */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
        {/* Left: Form */}
        <div
          className={cn(
            "no-print rounded-xl border border-border bg-white shadow-xs",
            mobilePane === "preview" && "hidden lg:block"
          )}
        >
          <div className="flex flex-wrap gap-1.5 border-b border-border p-3">
            {SECTION_TABS.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  activeSection === section.id
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                {section.label}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5">
            {activeSection === "personal" ? (
              <PersonalInfoForm
                value={doc.personalInfo}
                onChange={(personalInfo) =>
                  applyChange((prev) => ({ ...prev, personalInfo }))
                }
              />
            ) : null}

            {activeSection === "summary" ? (
              <SummaryForm
                value={doc.personalInfo.summary}
                onChange={(summary) =>
                  applyChange((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo, summary },
                  }))
                }
              />
            ) : null}

            {activeSection === "experience" ? (
              <ExperienceForm
                items={doc.experience}
                onChange={(experience) =>
                  applyChange((prev) => ({ ...prev, experience }))
                }
              />
            ) : null}

            {activeSection === "education" ? (
              <EducationForm
                items={doc.education}
                onChange={(education) =>
                  applyChange((prev) => ({ ...prev, education }))
                }
              />
            ) : null}

            {activeSection === "skills" ? (
              <SkillsForm
                items={doc.skills}
                onChange={(skills) =>
                  applyChange((prev) => ({ ...prev, skills }))
                }
              />
            ) : null}

            {activeSection === "projects" ? (
              <ProjectsForm
                items={doc.projects}
                onChange={(projects) =>
                  applyChange((prev) => ({ ...prev, projects }))
                }
              />
            ) : null}

            {activeSection === "certifications" ? (
              <CertificationsForm
                items={doc.certifications}
                onChange={(certifications) =>
                  applyChange((prev) => ({ ...prev, certifications }))
                }
              />
            ) : null}

            {activeSection === "achievements" ? (
              <AchievementsForm
                items={doc.achievements}
                onChange={(achievements) =>
                  applyChange((prev) => ({ ...prev, achievements }))
                }
              />
            ) : null}

            {activeSection === "positions" ? (
              <PositionsForm
                items={doc.positions}
                onChange={(positions) =>
                  applyChange((prev) => ({ ...prev, positions }))
                }
              />
            ) : null}

            {activeSection === "languages" ? (
              <LanguagesForm
                items={doc.languages}
                onChange={(languages) =>
                  applyChange((prev) => ({ ...prev, languages }))
                }
              />
            ) : null}
          </div>
        </div>

        {/* Right: Live A4 Preview */}
        <div
          className={cn(
            "overflow-x-auto rounded-xl border border-border bg-slate-200/70 p-4 sm:p-5 print:overflow-visible print:border-none print:bg-white print:p-0",
            mobilePane === "edit" && "hidden lg:block"
          )}
        >
          <div
            className={cn(
              "origin-top-left w-[210mm] print:scale-100",
              zoom === "50" && "scale-[0.5]",
              zoom === "75" && "scale-[0.75]",
              zoom === "100" && "scale-100",
              zoom === "fit" && "scale-[0.42] sm:scale-[0.65] lg:scale-[0.68] xl:scale-[0.78]"
            )}
          >
            <ResumePreview data={doc} />
          </div>
        </div>
      </div>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        documentId={doc.documentId}
        isPublic={doc.isPublic}
        onTogglePublic={(isPublic) =>
          applyChange((prev) => ({ ...prev, isPublic }))
        }
      />
    </div>
  );
}
