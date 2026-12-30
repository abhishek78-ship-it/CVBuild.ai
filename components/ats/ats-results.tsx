"use client";

import { Download, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AtsReportItem } from "@/features/ats/types";

function scoreColor(score: number): string {
  if (score >= 75) return "bg-emerald-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

function downloadReport(report: AtsReportItem) {
  const { analysisData: d } = report;
  const lines = [
    `CVbuild.ai ATS Analysis Report`,
    `Resume: ${report.resumeTitle}`,
    `Job Title: ${report.jobTitle || "N/A"}`,
    `Date: ${new Date(report.createdAt).toLocaleString()}`,
    ``,
    `SCORES (0-100)`,
    `- Overall Quality: ${d.scores.overallQuality}`,
    `- JD Match: ${d.scores.jdMatch}`,
    `- Keyword Match: ${d.scores.keywordMatch}`,
    `- Skills Match: ${d.scores.skillsMatch}`,
    `- Structure: ${d.scores.structure}`,
    `- Formatting: ${d.scores.formatting}`,
    ``,
    `MATCHED SKILLS: ${d.matchedSkills.join(", ") || "None"}`,
    `MISSING SKILLS: ${d.missingSkills.join(", ") || "None"}`,
    `MATCHED KEYWORDS: ${d.matchedKeywords.join(", ") || "None"}`,
    `MISSING KEYWORDS: ${d.missingKeywords.join(", ") || "None"}`,
    ``,
    `SUGGESTIONS:`,
    ...d.suggestions.map((s, i) => `${i + 1}. ${s}`),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ats-report-${report.reportId}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AtsResults({ report }: { report: AtsReportItem | null }) {
  if (!report) {
    return (
      <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          Your ATS analysis will appear here
        </p>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Upload a resume and paste a job description to see all 6 deterministic
          scores, missing keywords, and suggestions.
        </p>
      </div>
    );
  }

  const { analysisData: d } = report;
  const metrics = [
    { label: "Overall Quality", value: d.scores.overallQuality },
    { label: "JD Match", value: d.scores.jdMatch },
    { label: "Keyword Match", value: d.scores.keywordMatch },
    { label: "Skills Match", value: d.scores.skillsMatch },
    { label: "Structure", value: d.scores.structure },
    { label: "Formatting", value: d.scores.formatting },
  ];

  return (
    <div className="space-y-5 rounded-xl border border-border bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            ATS Report: {report.resumeTitle}
          </h2>
          <p className="text-xs text-muted-foreground">
            {report.jobTitle || "General Role"} · {d.wordCount} words
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadReport(report)}
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      </div>

      {/* 6 Scores */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-lg border border-border bg-slate-50/70 p-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600">{m.label}</span>
              <span className="text-sm font-bold text-slate-900">{m.value}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all ${scoreColor(m.value)}`}
                style={{ width: `${m.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Matched & Missing Skills */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Matched skills ({d.matchedSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {d.matchedSkills.length > 0 ? (
              d.matchedSkills.map((sk) => (
                <Badge key={sk} variant="success">
                  {sk}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">None detected</span>
            )}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-red-700">
            Missing skills ({d.missingSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {d.missingSkills.length > 0 ? (
              d.missingSkills.map((sk) => (
                <Badge key={sk} variant="destructive">
                  {sk}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">None missing</span>
            )}
          </div>
        </div>
      </div>

      {/* Keywords */}
      <div className="space-y-3 border-t border-border pt-4">
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-700">
            Matched keywords ({d.matchedKeywords.length})
          </p>
          <div className="flex flex-wrap gap-1">
            {d.matchedKeywords.slice(0, 20).map((kw) => (
              <Badge key={kw} variant="secondary">
                {kw}
              </Badge>
            ))}
          </div>
        </div>
        {d.missingKeywords.length > 0 ? (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Missing keywords ({d.missingKeywords.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {d.missingKeywords.slice(0, 20).map((kw) => (
                <Badge key={kw} variant="outline">
                  {kw}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Suggestions */}
      <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
          <Lightbulb className="h-4 w-4" />
          Suggestions
        </div>
        <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-950">
          {d.suggestions.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
