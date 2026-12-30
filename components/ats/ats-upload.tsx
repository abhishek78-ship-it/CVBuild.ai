"use client";

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ExtractedResumeInfo } from "@/features/ats/types";

interface AtsUploadProps {
  onExtracted: (info: ExtractedResumeInfo) => void;
  uploadedFileName: string | null;
}

export function AtsUpload({ onExtracted, uploadedFileName }: AtsUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    if (file.size > 5 * 1024 * 1024) {
      setError("File is too large. Maximum allowed size is 5 MB.");
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      setError("Unsupported file type. Please upload a PDF or DOCX file.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/ats/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        extracted?: ExtractedResumeInfo;
        error?: string;
      };
      if (!res.ok || !data.extracted) {
        setError(data.error ?? "Could not extract text from this file.");
        return;
      }
      onExtracted(data.extracted);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-xs">
      <div className="mb-3">
        <h2 className="text-base font-semibold text-slate-900">
          1. Upload resume
        </h2>
        <p className="text-xs text-muted-foreground">
          PDF or DOCX, maximum 5 MB. Text-based files only (scanned image PDFs
          cannot be read).
        </p>
      </div>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFile(e.dataTransfer.files[0]);
        }}
        className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center"
      >
        {isUploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        ) : uploadedFileName ? (
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        ) : (
          <FileUp className="h-8 w-8 text-slate-400" />
        )}

        <p className="mt-2 text-sm font-medium text-slate-800">
          {isUploading
            ? "Extracting text..."
            : uploadedFileName
              ? `Loaded: ${uploadedFileName}`
              : "Drag and drop your resume here"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Or choose a PDF / DOCX file from your device
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => void handleFile(e.target.files?.[0])}
          className="hidden"
          aria-label="Upload resume PDF or DOCX"
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
        >
          Choose file
        </Button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}
    </div>
  );
}
