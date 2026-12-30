"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PositionItem } from "@/features/document/types";

interface PositionsFormProps {
  items: PositionItem[];
  onChange: (next: PositionItem[]) => void;
}

export function PositionsForm({ items, onChange }: PositionsFormProps) {
  const reindex = (list: PositionItem[]) =>
    list.map((item, idx) => ({ ...item, sortOrder: idx }));

  const addItem = () => {
    onChange(
      reindex([
        ...items,
        {
          role: "",
          organization: "",
          startDate: "",
          endDate: "",
          description: "",
          sortOrder: items.length,
        },
      ])
    );
  };

  const updateItem = (idx: number, patch: Partial<PositionItem>) => {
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
          No positions of responsibility added yet.
        </p>
      ) : null}

      {items.map((item, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-lg border border-border bg-slate-50/70 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Position #{idx + 1}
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
                aria-label="Remove position"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`pos-role-${idx}`}>Role</Label>
              <Input
                id={`pos-role-${idx}`}
                value={item.role}
                onChange={(e) => updateItem(idx, { role: e.target.value })}
                placeholder="Technical Lead"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`pos-org-${idx}`}>Organization</Label>
              <Input
                id={`pos-org-${idx}`}
                value={item.organization}
                onChange={(e) =>
                  updateItem(idx, { organization: e.target.value })
                }
                placeholder="College Coding Club"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor={`pos-start-${idx}`}>Start date</Label>
              <Input
                id={`pos-start-${idx}`}
                value={item.startDate}
                onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                placeholder="Aug 2024"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`pos-end-${idx}`}>End date</Label>
              <Input
                id={`pos-end-${idx}`}
                value={item.endDate}
                onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                placeholder="May 2025"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor={`pos-desc-${idx}`}>Description</Label>
            <Textarea
              id={`pos-desc-${idx}`}
              rows={2}
              value={item.description}
              onChange={(e) => updateItem(idx, { description: e.target.value })}
              placeholder="Organized 6 workshops and mentored 80+ first-year students."
            />
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addItem} className="w-full">
        <Plus className="h-4 w-4" />
        Add position
      </Button>
    </div>
  );
}
