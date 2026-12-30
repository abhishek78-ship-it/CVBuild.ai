import type { ResumeDocument } from "@/features/document/types";
import {
  cleanUrlLabel,
  formatDateRange,
  toBullets,
  toSafeHref,
} from "./helpers";

export function MinimalClassicTemplate({ data }: { data: ResumeDocument }) {
  const p = data.personalInfo;
  const fullName = [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
  const accent = data.themeColor || "#334155";

  const contacts = [
    p.email,
    p.phone,
    p.address,
    p.linkedin ? cleanUrlLabel(p.linkedin) : "",
    p.github ? cleanUrlLabel(p.github) : "",
    p.portfolio ? cleanUrlLabel(p.portfolio) : "",
  ].filter(Boolean);

  return (
    <div className="min-h-[297mm] bg-white px-[16mm] py-[14mm] font-serif text-[9.8pt] leading-[1.48] text-slate-900">
      <header className="mb-6">
        <h1 className="text-[22pt] font-normal tracking-tight text-slate-950">
          {fullName || "Your Name"}
        </h1>
        {p.jobTitle ? (
          <p className="mt-0.5 text-[10.5pt] italic" style={{ color: accent }}>
            {p.jobTitle}
          </p>
        ) : null}
        {contacts.length > 0 ? (
          <p className="mt-2 text-[8.6pt] text-slate-600">
            {contacts.join("  |  ")}
          </p>
        ) : null}
      </header>

      <div className="space-y-5">
        {p.summary.trim() ? (
          <section className="resume-section">
            <h2 className="mb-1.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Summary
            </h2>
            <p className="whitespace-pre-line text-slate-800">{p.summary.trim()}</p>
          </section>
        ) : null}

        {data.experience.some((e) => e.companyName || e.jobTitle || e.responsibilities) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Experience
            </h2>
            <div className="space-y-3">
              {data.experience
                .filter((e) => e.companyName || e.jobTitle || e.responsibilities)
                .map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between gap-2">
                      <p className="font-bold text-slate-950">
                        {exp.jobTitle}
                        {exp.companyName ? `, ${exp.companyName}` : ""}
                      </p>
                      <span className="text-[8.8pt] italic text-slate-600">
                        {formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking)}
                      </span>
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[9.3pt] text-slate-800">
                      {toBullets(exp.responsibilities).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.education.some((e) => e.institution || e.degree) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Education
            </h2>
            <div className="space-y-2">
              {data.education
                .filter((e) => e.institution || e.degree)
                .map((edu, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-950">{edu.institution}</p>
                      <p className="text-[9.2pt] text-slate-700">
                        {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                        {edu.cgpa ? ` — CGPA: ${edu.cgpa}` : ""}
                      </p>
                    </div>
                    <span className="text-[8.8pt] italic text-slate-600">
                      {formatDateRange(edu.startDate, edu.endDate)}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.projects.some((pr) => pr.name || pr.description) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Projects
            </h2>
            <div className="space-y-2">
              {data.projects
                .filter((pr) => pr.name || pr.description)
                .map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-slate-950">{proj.name}</span>
                      <span className="text-[8.5pt] text-slate-600">
                        {proj.githubUrl ? (
                          <a href={toSafeHref(proj.githubUrl)} target="_blank" rel="noreferrer" className="underline">
                            GitHub
                          </a>
                        ) : null}
                        {proj.githubUrl && proj.liveUrl ? " · " : ""}
                        {proj.liveUrl ? (
                          <a href={toSafeHref(proj.liveUrl)} target="_blank" rel="noreferrer" className="underline">
                            Live
                          </a>
                        ) : null}
                      </span>
                    </div>
                    {proj.techStack ? (
                      <p className="text-[8.6pt] italic text-slate-600">{proj.techStack}</p>
                    ) : null}
                    <p className="text-[9.2pt] text-slate-800">{proj.description}</p>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.skills.some((s) => s.skillCategory || s.skills) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Skills
            </h2>
            <div className="space-y-1 text-[9.3pt]">
              {data.skills
                .filter((s) => s.skillCategory || s.skills)
                .map((s, idx) => (
                  <p key={idx}>
                    {s.skillCategory ? <span className="font-bold">{s.skillCategory}: </span> : null}
                    {s.skills}
                  </p>
                ))}
            </div>
          </section>
        ) : null}

        {data.certifications.some((c) => c.name || c.issuer) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Certifications
            </h2>
            <ul className="space-y-1 text-[9.2pt]">
              {data.certifications
                .filter((c) => c.name || c.issuer)
                .map((c, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span>
                      <span className="font-semibold">{c.name}</span>
                      {c.issuer ? ` — ${c.issuer}` : ""}
                    </span>
                    <span className="italic text-slate-600">{c.date}</span>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {data.achievements.some((a) => a.title || a.description) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Achievements
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-[9.2pt]">
              {data.achievements
                .filter((a) => a.title || a.description)
                .map((a, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{a.title}</span>
                    {a.title && a.description ? ": " : ""}
                    {a.description}
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {data.positions.some((pos) => pos.role || pos.organization) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Positions of Responsibility
            </h2>
            <div className="space-y-1.5 text-[9.2pt]">
              {data.positions
                .filter((pos) => pos.role || pos.organization)
                .map((pos, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between gap-2">
                      <span className="font-bold">
                        {pos.role}
                        {pos.organization ? `, ${pos.organization}` : ""}
                      </span>
                      <span className="italic text-slate-600">
                        {formatDateRange(pos.startDate, pos.endDate)}
                      </span>
                    </div>
                    {pos.description ? <p>{pos.description}</p> : null}
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.languages.some((l) => l.language) ? (
          <section className="resume-section">
            <h2 className="mb-1 border-b border-slate-200 pb-0.5 text-[8.8pt] font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
              Languages
            </h2>
            <p className="text-[9.2pt]">
              {data.languages
                .filter((l) => l.language)
                .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
                .join(", ")}
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
