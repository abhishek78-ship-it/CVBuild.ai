"use client";

import { useState } from "react";
import { GitCompareArrows, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AtsAnalysisResult } from "@/features/ats/types";

interface ComparisonResponse {
  comparison: {
    winner: string;
    resumeA: { label: string } & AtsAnalysisResult;
    resumeB: { label: string } & AtsAnalysisResult;
  };
}

export function AtsCompare() {
  const [labelA, setLabelA] = useState("Resume A");
  const [textA, setTextA] = useState("");
  const [labelB, setLabelB] = useState("Resume B");
  const [textB, setTextB] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ComparisonResponse["comparison"] | null>(
    null
  );

  const handleCompare = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ats/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeALabel: labelA.trim() || "Resume A",
          resumeAText: textA,
          resumeBLabel: labelB.trim() || "Resume B",
          resumeBText: textB,
          jobTitle,
          jobDescription,
        }),
      });
      const data = (await res.json()) as Partial<ComparisonResponse> & {
        error?: string;
      };
      if (!res.ok || !data.comparison) {
        setError(data.error ?? "Comparison failed.");
        return;
      }
      setResult(data.comparison);
    } catch {
      setError("Network error while comparing resumes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-border bg-white p-5 shadow-xs">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Compare two resumes
        </h2>
        <p className="text-xs text-muted-foreground">
          Score two resume versions side by side against the same job
          description.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cmp-label-a">Resume A label</Label>
          <Input
            id="cmp-label-a"
            value={labelA}
            onChange={(e) => setLabelA(e.target.value)}
          />
          <Textarea
            rows={5}
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Paste Resume A text..."
            aria-label="Resume A text"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cmp-label-b">Resume B label</Label>
          <Input
            id="cmp-label-b"
            value={labelB}
            onChange={(e) => setLabelB(e.target.value)}
          />
          <Textarea
            rows={5}
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Paste Resume B text..."
            aria-label="Resume B text"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="cmp-role">Job title</Label>
          <Input
            id="cmp-role"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Frontend Engineer"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor="cmp-jd">Job description</Label>
          <Textarea
            id="cmp-jd"
            rows={2}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job description..."
          />
        </div>
      </div>

      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        type="button"
        disabled={
          loading ||
          textA.trim().length < 20 ||
          textB.trim().length < 20 ||
          jobDescription.trim().length < 10
        }
        onClick={() => void handleCompare()}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <GitCompareArrows className="h-4 w-4" />
        )}
        Compare resumes
      </Button>

      {result ? (
        <div className="space-y-3 rounded-lg border border-border bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">
              Stronger JD Match:
            </span>
            <Badge variant="success">{result.winner}</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[result.resumeA, result.resumeB].map((item) => (
              <div
                key={item.label}
                className="rounded-md border border-border bg-white p-3 text-xs"
              >
                <p className="font-semibold text-slate-900">{item.label}</p>
                <div className="mt-2 grid grid-cols-2 gap-1 text-slate-700">
                  <span>JD Match:</span>
                  <strong className="text-right">{item.scores.jdMatch}%</strong>
                  <span>Overall:</span>
                  <strong className="text-right">
                    {item.scores.overallQuality}%
                  </strong>
                  <span>Skills:</span>
                  <strong className="text-right">
                    {item.scores.skillsMatch}%
                  </strong>
                  <span>Keywords:</span>
                  <strong className="text-right">
                    {item.scores.keywordMatch}%
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
