"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImproveWithAiProps {
  kind: "summary" | "experience" | "project";
  text: string;
  role?: string;
  onAccept: (improved: string) => void;
}

export function ImproveWithAi({
  kind,
  text,
  role,
  onAccept,
}: ImproveWithAiProps) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImprove = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/ats/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, text, role }),
      });
      const data = (await res.json()) as {
        improved?: string;
        usedFallback?: boolean;
        notice?: string;
        error?: string;
      };
      if (!res.ok || !data.improved) {
        setError(data.error ?? "Could not generate suggestion.");
        return;
      }
      setSuggestion(data.improved);
      if (data.notice) setNotice(data.notice);
    } catch {
      setError("Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={() => void handleImprove()}
        className="gap-1.5 text-primary hover:bg-accent"
      >
        {loading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Improving...
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5" />
            Improve with AI
          </>
        )}
      </Button>

      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {suggestion !== null ? (
        <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-blue-900">
              AI Suggestion
            </span>
            {notice ? (
              <span className="text-[11px] text-amber-800">{notice}</span>
            ) : null}
          </div>
          <p className="whitespace-pre-line rounded bg-white p-2.5 text-xs leading-relaxed text-slate-800 ring-1 ring-blue-100">
            {suggestion}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onAccept(suggestion);
                setSuggestion(null);
                setNotice(null);
              }}
            >
              <Check className="h-3.5 w-3.5" />
              Accept
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setSuggestion(null);
                setNotice(null);
              }}
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
