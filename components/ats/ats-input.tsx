"use client";

import { FilePlus2, Loader2, ScanSearch, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface AtsFormState {
  resumeTitle: string;
  candidateName: string;
  candidateEmail: string;
  detectedSkills: string;
  resumeText: string;
  jobTitle: string;
  jobDescription: string;
}

interface AtsInputProps {
  value: AtsFormState;
  onChange: (next: AtsFormState) => void;
  onAnalyze: () => void;
  onGenerateJd: () => void;
  onImport: () => void;
  isAnalyzing: boolean;
  isGeneratingJd: boolean;
  isImporting: boolean;
  jdNotice: string | null;
  error: string | null;
}

export function AtsInput({
  value,
  onChange,
  onAnalyze,
  onGenerateJd,
  onImport,
  isAnalyzing,
  isGeneratingJd,
  isImporting,
  jdNotice,
  error,
}: AtsInputProps) {
  const update = (field: keyof AtsFormState, fieldVal: string) =>
    onChange({ ...value, [field]: fieldVal });

  return (
    <div className="space-y-4 rounded-xl border border-border bg-white p-5 shadow-xs">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          2. Review details &amp; job description
        </h2>
        <p className="text-xs text-muted-foreground">
          Edit autofilled fields if needed, then paste the target job
          description.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="ats-resume-title">Resume label</Label>
          <Input
            id="ats-resume-title"
            value={value.resumeTitle}
            onChange={(e) => update("resumeTitle", e.target.value)}
            placeholder="e.g., Alex Resume v2"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="ats-name">Detected name</Label>
          <Input
            id="ats-name"
            value={value.candidateName}
            onChange={(e) => update("candidateName", e.target.value)}
            placeholder="Full name"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="ats-email">Detected email</Label>
          <Input
            id="ats-email"
            value={value.candidateEmail}
            onChange={(e) => update("candidateEmail", e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="ats-skills">Detected skills (comma-separated)</Label>
          <Input
            id="ats-skills"
            value={value.detectedSkills}
            onChange={(e) => update("detectedSkills", e.target.value)}
            placeholder="TypeScript, React, SQL..."
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="ats-resume-text">Resume text</Label>
        <Textarea
          id="ats-resume-text"
          rows={5}
          value={value.resumeText}
          onChange={(e) => update("resumeText", e.target.value)}
          placeholder="Uploaded resume text appears here — or paste it directly."
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="ats-job-title">Target job title</Label>
          <Input
            id="ats-job-title"
            value={value.jobTitle}
            onChange={(e) => update("jobTitle", e.target.value)}
            placeholder="e.g., Full Stack Developer"
          />
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="ats-jd">Job description</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isGeneratingJd || value.jobTitle.trim().length < 2}
            onClick={onGenerateJd}
            className="h-7 gap-1 px-2 text-xs text-primary hover:bg-accent"
          >
            {isGeneratingJd ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            Generate JD with AI
          </Button>
        </div>
        <Textarea
          id="ats-jd"
          rows={6}
          value={value.jobDescription}
          onChange={(e) => update("jobDescription", e.target.value)}
          placeholder="Paste the full job description here — or enter a job title above and click Generate JD with AI."
        />
        {jdNotice ? (
          <p className="text-[11px] text-amber-800">{jdNotice}</p>
        ) : null}
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          onClick={onAnalyze}
          disabled={
            isAnalyzing ||
            value.resumeText.trim().length < 20 ||
            value.jobDescription.trim().length < 10
          }
          className="flex-1"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <ScanSearch className="h-4 w-4" />
              Run ATS Check
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isImporting || value.resumeText.trim().length < 20}
          onClick={onImport}
        >
          {isImporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FilePlus2 className="h-4 w-4" />
          )}
          Import to editor
        </Button>
      </div>
    </div>
  );
}
