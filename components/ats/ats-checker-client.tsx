"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AtsReportItem, ExtractedResumeInfo } from "@/features/ats/types";
import { AtsUpload } from "./ats-upload";
import { AtsInput, type AtsFormState } from "./ats-input";
import { AtsResults } from "./ats-results";
import { AtsHistory } from "./ats-history";
import { AtsCompare } from "./ats-compare";

const INITIAL_FORM: AtsFormState = {
  resumeTitle: "Uploaded Resume",
  candidateName: "",
  candidateEmail: "",
  detectedSkills: "",
  resumeText: "",
  jobTitle: "",
  jobDescription: "",
};

export function AtsCheckerClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<AtsFormState>(INITIAL_FORM);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<AtsReportItem | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [jdNotice, setJdNotice] = useState<string | null>(null);

  const historyQuery = useQuery<{ reports: AtsReportItem[] }>({
    queryKey: ["ats-history"],
    queryFn: async () => {
      const res = await fetch("/api/ats/history");
      if (!res.ok) throw new Error("Failed to load history.");
      return res.json() as Promise<{ reports: AtsReportItem[] }>;
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      setAnalyzeError(null);
      const skillsOverride = form.detectedSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/ats/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeTitle: form.resumeTitle.trim() || "Uploaded Resume",
          resumeText: form.resumeText,
          jobTitle: form.jobTitle,
          jobDescription: form.jobDescription,
          skillsOverride,
        }),
      });
      const data = (await res.json()) as {
        report?: AtsReportItem;
        error?: string;
      };
      if (!res.ok || !data.report) {
        throw new Error(data.error ?? "Analysis failed.");
      }
      return data.report;
    },
    onSuccess: (report) => {
      setActiveReport(report);
      void queryClient.invalidateQueries({ queryKey: ["ats-history"] });
    },
    onError: (err) => {
      setAnalyzeError(err instanceof Error ? err.message : "Analysis failed.");
    },
  });

  const generateJdMutation = useMutation({
    mutationFn: async () => {
      setAnalyzeError(null);
      setJdNotice(null);
      const res = await fetch("/api/ats/generate-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: form.jobTitle }),
      });
      const data = (await res.json()) as {
        jobDescription?: string;
        notice?: string;
        error?: string;
      };
      if (!res.ok || !data.jobDescription) {
        throw new Error(data.error ?? "Could not generate job description.");
      }
      return data;
    },
    onSuccess: (data) => {
      setForm((prev) => ({
        ...prev,
        jobDescription: data.jobDescription ?? prev.jobDescription,
      }));
      if (data.notice) setJdNotice(data.notice);
    },
    onError: (err) => {
      setAnalyzeError(
        err instanceof Error ? err.message : "Failed to generate JD."
      );
    },
  });

  const importMutation = useMutation({
    mutationFn: async () => {
      setAnalyzeError(null);
      const skills = form.detectedSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/ats/import-to-cvbuild", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.resumeTitle.trim() || "Imported Resume",
          name: form.candidateName,
          jobTitle: form.jobTitle,
          email: form.candidateEmail,
          skills,
          resumeText: form.resumeText,
        }),
      });
      const data = (await res.json()) as {
        document?: { documentId: string };
        error?: string;
      };
      if (!res.ok || !data.document) {
        throw new Error(data.error ?? "Failed to import resume.");
      }
      return data.document.documentId;
    },
    onSuccess: (docId) => {
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      router.push(`/dashboard/document/${docId}/edit`);
    },
    onError: (err) => {
      setAnalyzeError(
        err instanceof Error ? err.message : "Failed to import resume."
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const res = await fetch(`/api/ats/history/${reportId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed.");
      return reportId;
    },
    onSuccess: (deletedId) => {
      if (activeReport?.reportId === deletedId) setActiveReport(null);
      void queryClient.invalidateQueries({ queryKey: ["ats-history"] });
    },
  });

  const handleExtracted = (info: ExtractedResumeInfo) => {
    setUploadedFileName(info.fileName);
    setForm((prev) => ({
      ...prev,
      resumeTitle: info.fileName.replace(/\.(pdf|docx)$/i, "") || prev.resumeTitle,
      candidateName: info.name,
      candidateEmail: info.email,
      detectedSkills: info.skills.join(", "),
      resumeText: info.text,
      jobTitle: prev.jobTitle || info.jobTitle,
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          ATS Resume Checker
        </h1>
        <p className="text-sm text-muted-foreground">
          Deterministic 6-metric scoring — the same resume and job description
          always produce the exact same score.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <AtsUpload
            onExtracted={handleExtracted}
            uploadedFileName={uploadedFileName}
          />
          <AtsInput
            value={form}
            onChange={setForm}
            onAnalyze={() => analyzeMutation.mutate()}
            onGenerateJd={() => generateJdMutation.mutate()}
            onImport={() => importMutation.mutate()}
            isAnalyzing={analyzeMutation.isPending}
            isGeneratingJd={generateJdMutation.isPending}
            isImporting={importMutation.isPending}
            jdNotice={jdNotice}
            error={analyzeError}
          />
        </div>

        <div className="space-y-5">
          <AtsResults report={activeReport} />
          <AtsHistory
            reports={historyQuery.data?.reports ?? []}
            isLoading={historyQuery.isLoading}
            activeReportId={activeReport?.reportId ?? null}
            onSelect={setActiveReport}
            onDelete={(id) => deleteMutation.mutate(id)}
          />
        </div>
      </div>

      <AtsCompare />
    </div>
  );
}
