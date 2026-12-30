"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImproveWithAi } from "@/components/ai/improve-with-ai";
import type { ExperienceItem } from "@/features/document/types";

interface ExperienceFormProps {
  items: ExperienceItem[];
  onChange: (next: ExperienceItem[]) => void;
}

export function ExperienceForm({ items, onChange }: ExperienceFormProps) {
  const reindex = (list: ExperienceItem[]) =>
    list.map((item, idx) => ({ ...item, sortOrder: idx }));

  const addItem = () => {
    onChange(
      reindex([
        ...items,
        {
          companyName: "",
          jobTitle: "",
          startDate: "",
          endDate: "",
          currentlyWorking: false,
          responsibilities: "",
          sortOrder: items.length,
        },
      ])
    );
  };

  const updateItem = (idx: number, patch: Partial<ExperienceItem>) => {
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
          No experience added yet. Empty sections are hidden in the preview.
        </p>
      ) : null}

      {items.map((item, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-lg border border-border bg-slate-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Experience #{idx + 1}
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
                aria-label="Remove experience"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`exp-role-${idx}`}>Role / job title</Label>
              <Input
                id={`exp-role-${idx}`}
                value={item.jobTitle}
                onChange={(e) => updateItem(idx, { jobTitle: e.target.value })}
                placeholder="Frontend Developer"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`exp-company-${idx}`}>Company</Label>
              <Input
                id={`exp-company-${idx}`}
                value={item.companyName}
                onChange={(e) => updateItem(idx, { companyName: e.target.value })}
                placeholder="Acme Corp"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`exp-start-${idx}`}>Start date</Label>
              <Input
                id={`exp-start-${idx}`}
                value={item.startDate}
                onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                placeholder="Jun 2024"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`exp-end-${idx}`}>End date</Label>
              <Input
                id={`exp-end-${idx}`}
                disabled={item.currentlyWorking}
                value={item.currentlyWorking ? "" : item.endDate}
                onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                placeholder={item.currentlyWorking ? "Present" : "Dec 2025"}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={item.currentlyWorking}
              onChange={(e) =>
                updateItem(idx, { currentlyWorking: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-primary"
            />
            I currently work here
          </label>

          <div className="space-y-1">
            <Label htmlFor={`exp-resp-${idx}`}>
              Responsibilities (one bullet per line)
            </Label>
            <Textarea
              id={`exp-resp-${idx}`}
              rows={4}
              value={item.responsibilities}
              onChange={(e) =>
                updateItem(idx, { responsibilities: e.target.value })
              }
              placeholder={"Built responsive React dashboard used by 2,000+ students\nReduced API response time by 35% through query caching"}
            />
            <ImproveWithAi
              kind="experience"
              text={item.responsibilities}
              role={item.jobTitle}
              onAccept={(improved) =>
                updateItem(idx, { responsibilities: improved })
              }
            />
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="h-4 w-4" />
        Add experience
      </Button>
    </div>
  );
}
