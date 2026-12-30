"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EducationItem } from "@/features/document/types";

interface EducationFormProps {
  items: EducationItem[];
  onChange: (next: EducationItem[]) => void;
}

export function EducationForm({ items, onChange }: EducationFormProps) {
  const reindex = (list: EducationItem[]) =>
    list.map((item, idx) => ({ ...item, sortOrder: idx }));

  const addItem = () => {
    onChange(
      reindex([
        ...items,
        {
          institution: "",
          degree: "",
          fieldOfStudy: "",
          startDate: "",
          endDate: "",
          cgpa: "",
          sortOrder: items.length,
        },
      ])
    );
  };

  const updateItem = (idx: number, patch: Partial<EducationItem>) => {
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
          No education added yet.
        </p>
      ) : null}

      {items.map((item, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-lg border border-border bg-slate-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Education #{idx + 1}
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
                aria-label="Remove education"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor={`edu-inst-${idx}`}>Institution</Label>
            <Input
              id={`edu-inst-${idx}`}
              value={item.institution}
              onChange={(e) => updateItem(idx, { institution: e.target.value })}
              placeholder="IIT Delhi"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`edu-degree-${idx}`}>Degree</Label>
              <Input
                id={`edu-degree-${idx}`}
                value={item.degree}
                onChange={(e) => updateItem(idx, { degree: e.target.value })}
                placeholder="B.Tech"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`edu-field-${idx}`}>Field of study</Label>
              <Input
                id={`edu-field-${idx}`}
                value={item.fieldOfStudy}
                onChange={(e) => updateItem(idx, { fieldOfStudy: e.target.value })}
                placeholder="Computer Science"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor={`edu-start-${idx}`}>Start</Label>
              <Input
                id={`edu-start-${idx}`}
                value={item.startDate}
                onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                placeholder="2022"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`edu-end-${idx}`}>End</Label>
              <Input
                id={`edu-end-${idx}`}
                value={item.endDate}
                onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                placeholder="2026"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`edu-cgpa-${idx}`}>CGPA / %</Label>
              <Input
                id={`edu-cgpa-${idx}`}
                value={item.cgpa}
                onChange={(e) => updateItem(idx, { cgpa: e.target.value })}
                placeholder="8.6 / 10"
              />
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="h-4 w-4" />
        Add education
      </Button>
    </div>
  );
}
