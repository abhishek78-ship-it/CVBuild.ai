"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LanguageItem } from "@/features/document/types";

const PROFICIENCY_OPTIONS = [
  "Native",
  "Fluent",
  "Professional",
  "Intermediate",
  "Basic",
];

interface LanguagesFormProps {
  items: LanguageItem[];
  onChange: (next: LanguageItem[]) => void;
}

export function LanguagesForm({ items, onChange }: LanguagesFormProps) {
  const reindex = (list: LanguageItem[]) =>
    list.map((item, idx) => ({ ...item, sortOrder: idx }));

  const addItem = () => {
    onChange(
      reindex([
        ...items,
        { language: "", proficiency: "Professional", sortOrder: items.length },
      ])
    );
  };

  const updateItem = (idx: number, patch: Partial<LanguageItem>) => {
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
          No languages added yet.
        </p>
      ) : null}

      {items.map((item, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-lg border border-border bg-slate-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Language #{idx + 1}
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
                aria-label="Remove language"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`lang-name-${idx}`}>Language</Label>
              <Input
                id={`lang-name-${idx}`}
                value={item.language}
                onChange={(e) => updateItem(idx, { language: e.target.value })}
                placeholder="English"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`lang-prof-${idx}`}>Proficiency</Label>
              <select
                id={`lang-prof-${idx}`}
                value={item.proficiency}
                onChange={(e) =>
                  updateItem(idx, { proficiency: e.target.value })
                }
                className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
              >
                {PROFICIENCY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="h-4 w-4" />
        Add language
      </Button>
    </div>
  );
}
