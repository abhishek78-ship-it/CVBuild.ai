"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImproveWithAi } from "@/components/ai/improve-with-ai";
import type { ProjectItem } from "@/features/document/types";

interface ProjectsFormProps {
  items: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
}

export function ProjectsForm({ items, onChange }: ProjectsFormProps) {
  const reindex = (list: ProjectItem[]) =>
    list.map((item, idx) => ({ ...item, sortOrder: idx }));

  const addItem = () => {
    onChange(
      reindex([
        ...items,
        {
          name: "",
          description: "",
          techStack: "",
          githubUrl: "",
          liveUrl: "",
          sortOrder: items.length,
        },
      ])
    );
  };

  const updateItem = (idx: number, patch: Partial<ProjectItem>) => {
    onChange(
      reindex(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
    );
  };

  const removeItem = (idx: number) => {
    onChange(reindex(items.filter((_, i) => i !== idx)));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(reindex(copy));
  };

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-muted-foreground">
          No projects added yet.
        </p>
      ) : null}

      {items.map((item, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-lg border border-border bg-slate-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Project #{idx + 1}
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={idx === 0}
                onClick={() => moveItem(idx, -1)}
                aria-label="Move up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={idx === items.length - 1}
                onClick={() => moveItem(idx, 1)}
                aria-label="Move down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => removeItem(idx)}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                aria-label="Remove project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor={`proj-name-${idx}`}>Project name</Label>
            <Input
              id={`proj-name-${idx}`}
              value={item.name}
              onChange={(e) => updateItem(idx, { name: e.target.value })}
              placeholder="CVbuild.ai"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor={`proj-stack-${idx}`}>Tech stack</Label>
            <Input
              id={`proj-stack-${idx}`}
              value={item.techStack}
              onChange={(e) => updateItem(idx, { techStack: e.target.value })}
              placeholder="Next.js, TypeScript, Tailwind, Drizzle"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor={`proj-desc-${idx}`}>
              Description (one bullet per line)
            </Label>
            <Textarea
              id={`proj-desc-${idx}`}
              rows={3}
              value={item.description}
              onChange={(e) => updateItem(idx, { description: e.target.value })}
              placeholder="Built a resume builder with live A4 preview and deterministic ATS scoring."
            />
            <ImproveWithAi
              kind="project"
              text={item.description}
              role={item.name}
              onAccept={(improved) => updateItem(idx, { description: improved })}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`proj-gh-${idx}`}>GitHub URL</Label>
              <Input
                id={`proj-gh-${idx}`}
                value={item.githubUrl}
                onChange={(e) => updateItem(idx, { githubUrl: e.target.value })}
                placeholder="github.com/user/repo"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`proj-live-${idx}`}>Live URL</Label>
              <Input
                id={`proj-live-${idx}`}
                value={item.liveUrl}
                onChange={(e) => updateItem(idx, { liveUrl: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="h-4 w-4" />
        Add project
      </Button>
    </div>
  );
}
