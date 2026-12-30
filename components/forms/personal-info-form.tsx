"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImproveWithAi } from "@/components/ai/improve-with-ai";
import type { PersonalInfoData } from "@/features/document/types";

interface PersonalInfoFormProps {
  value: PersonalInfoData;
  onChange: (next: PersonalInfoData) => void;
}

export function PersonalInfoForm({ value, onChange }: PersonalInfoFormProps) {
  const update = (field: keyof PersonalInfoData, fieldValue: string) => {
    onChange({ ...value, [field]: fieldValue });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pi-firstName">First name</Label>
          <Input
            id="pi-firstName"
            value={value.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder="Alex"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pi-lastName">Last name</Label>
          <Input
            id="pi-lastName"
            value={value.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder="Sharma"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pi-jobTitle">Job title / headline</Label>
        <Input
          id="pi-jobTitle"
          value={value.jobTitle}
          onChange={(e) => update("jobTitle", e.target.value)}
          placeholder="Software Engineer"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pi-email">Email</Label>
          <Input
            id="pi-email"
            type="email"
            value={value.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="alex@example.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pi-phone">Phone</Label>
          <Input
            id="pi-phone"
            value={value.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+91 98765 43210"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pi-address">Location / address</Label>
        <Input
          id="pi-address"
          value={value.address}
          onChange={(e) => update("address", e.target.value)}
          placeholder="Bengaluru, India"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pi-linkedin">LinkedIn URL</Label>
          <Input
            id="pi-linkedin"
            value={value.linkedin}
            onChange={(e) => update("linkedin", e.target.value)}
            placeholder="linkedin.com/in/alex"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pi-github">GitHub URL</Label>
          <Input
            id="pi-github"
            value={value.github}
            onChange={(e) => update("github", e.target.value)}
            placeholder="github.com/alex"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pi-portfolio">Portfolio / website</Label>
        <Input
          id="pi-portfolio"
          value={value.portfolio}
          onChange={(e) => update("portfolio", e.target.value)}
          placeholder="https://alex.dev"
        />
      </div>
    </div>
  );
}

export function SummaryForm({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="pi-summary">Professional summary</Label>
      <Textarea
        id="pi-summary"
        rows={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write 2–4 concise sentences highlighting your core skills, experience, and career goals."
      />
      <p className="text-xs text-muted-foreground">
        Keep it concise and focused on measurable impact and relevant keywords.
      </p>
      <ImproveWithAi kind="summary" text={value} onAccept={onChange} />
    </div>
  );
}
