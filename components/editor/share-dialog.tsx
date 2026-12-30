"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: string;
  isPublic: boolean;
  onTogglePublic: (next: boolean) => void;
}

export function ShareDialog({
  open,
  onOpenChange,
  documentId,
  isPublic,
  onTogglePublic,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/preview/${documentId}`
      : `/preview/${documentId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Share resume"
      description="Sharing is off by default. Turn it on to let anyone with the link view or print your resume."
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-slate-50 p-3">
          <div className="flex items-center gap-2.5">
            {isPublic ? (
              <Globe className="h-5 w-5 text-emerald-600" />
            ) : (
              <Lock className="h-5 w-5 text-slate-500" />
            )}
            <div>
              <p className="text-sm font-medium text-slate-900">
                {isPublic ? "Public link enabled" : "Private resume"}
              </p>
              <p className="text-xs text-muted-foreground">
                {isPublic
                  ? "Anyone with the link can view this resume."
                  : "Only you can access this resume."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant={isPublic ? "outline" : "default"}
            onClick={() => onTogglePublic(!isPublic)}
          >
            {isPublic ? "Turn off" : "Turn on"}
          </Button>
        </div>

        {isPublic ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input value={shareUrl} readOnly aria-label="Public share link" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => void handleCopy()}
                aria-label="Copy share link"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <a
              href={`/preview/${documentId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Open public preview
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
