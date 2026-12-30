import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  LayoutTemplate,
  ScanSearch,
  Share2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEMPLATE_OPTIONS } from "@/features/document/types";

const FEATURES = [
  {
    icon: FileText,
    title: "Live A4 Resume Editor",
    description:
      "Edit all 10 resume sections with instant A4 preview and automatic saving.",
  },
  {
    icon: LayoutTemplate,
    title: "4 Switchable Templates",
    description:
      "Switch between ATS-Friendly, Modern Professional, Minimal Classic, and Executive Dark without losing content.",
  },
  {
    icon: ScanSearch,
    title: "Deterministic ATS Checker",
    description:
      "Upload PDF or DOCX resumes, compare against job descriptions, and track your score history.",
  },
  {
    icon: Sparkles,
    title: "AI Writing Suggestions",
    description:
      "Improve summaries, bullets, and descriptions with Gemini AI and built-in offline fallback.",
  },
  {
    icon: Share2,
    title: "Private Sharing Links",
    description:
      "Keep resumes private by default, toggle public share links on or off anytime, and export selectable-text PDFs.",
  },
  {
    icon: CheckCircle2,
    title: "Local-First & Secure",
    description:
      "PBKDF2-SHA512 password hashing, signed HTTP-only cookies, and full offline core support.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <FileText className="h-4 w-4" />
            </span>
            <span>
              CVbuild<span className="text-primary">.ai</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">
                Get started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          <Sparkles className="h-3.5 w-3.5" />
          AI Resume Builder &amp; Deterministic ATS Checker
        </span>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Build an ATS-ready resume and download it in under 10 minutes
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
          Create a clean A4 resume with live preview, switch between four
          professional templates, export selectable-text PDFs, share by link,
          and score against any job description.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register">
            <Button size="lg">
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl border border-border bg-white p-5 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  {feature.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Templates preview */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Four templates, one shared resume
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Switch designs anytime without retyping a single word.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATE_OPTIONS.map((template) => (
              <div
                key={template.value}
                className="rounded-xl border border-border bg-slate-50 p-4"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {template.label}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {template.description}
                </p>
                <p className="mt-3 text-xs font-medium text-primary">
                  Best for: {template.bestFor}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-slate-50 py-8 text-center text-xs text-muted-foreground">
        CVbuild.ai — Version 1.0
      </footer>
    </div>
  );
}
