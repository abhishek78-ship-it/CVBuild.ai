import type { ResumeDocument } from "@/features/document/types";
import {
  cleanUrlLabel,
  formatDateRange,
  parseSkillTags,
  toBullets,
  toSafeHref,
} from "./helpers";

export function ExecutiveDarkTemplate({ data }: { data: ResumeDocument }) {
  const p = data.personalInfo;
  const fullName = [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
  const accent = data.themeColor || "#38bdf8";

  const contacts = [
    p.email ? { label: p.email, href: `mailto:${p.email}` } : null,
    p.phone ? { label: p.phone, href: `tel:${p.phone}` } : null,
    p.address ? { label: p.address, href: "" } : null,
    p.linkedin ? { label: cleanUrlLabel(p.linkedin), href: toSafeHref(p.linkedin) } : null,
    p.github ? { label: cleanUrlLabel(p.github), href: toSafeHref(p.github) } : null,
    p.portfolio ? { label: cleanUrlLabel(p.portfolio), href: toSafeHref(p.portfolio) } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  return (
    <div className="min-h-[297mm] bg-slate-950 px-[15mm] py-[13mm] text-[9.5pt] leading-[1.45] text-slate-100">
      <header className="border-b border-slate-700 pb-4">
        <div className="mb-2 h-1 w-14 rounded-full" style={{ backgroundColor: accent }} />
        <h1 className="text-[22pt] font-bold tracking-tight text-white">
          {fullName || "Your Name"}
        </h1>
        {p.jobTitle ? (
          <p className="mt-0.5 text-[11pt] font-medium" style={{ color: accent }}>
            {p.jobTitle}
          </p>
        ) : null}
        {contacts.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[8.4pt] text-slate-300">
            {contacts.map((c, idx) =>
              c.href ? (
                <a key={idx} href={c.href} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                  {c.label}
                </a>
              ) : (
                <span key={idx}>{c.label}</span>
              )
            )}
          </div>
        ) : null}
      </header>

      <div className="mt-5 space-y-5">
        {p.summary.trim() ? (
          <section className="resume-section">
            <h2 className="mb-1.5 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Executive Summary
            </h2>
            <p className="whitespace-pre-line text-slate-200">{p.summary.trim()}</p>
          </section>
        ) : null}

        {data.experience.some((e) => e.companyName || e.jobTitle || e.responsibilities) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Experience
            </h2>
            <div className="space-y-3.5">
              {data.experience
                .filter((e) => e.companyName || e.jobTitle || e.responsibilities)
                .map((exp, idx) => (
                  <div key={idx} className="rounded-md bg-slate-900/90 p-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold text-white">
                        {exp.jobTitle}
                        {exp.companyName ? <span className="font-normal text-slate-300"> — {exp.companyName}</span> : null}
                      </p>
                      <span className="text-[8.2pt] text-slate-400">
                        {formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking)}
                      </span>
                    </div>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[9pt] text-slate-200">
                      {toBullets(exp.responsibilities).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.projects.some((pr) => pr.name || pr.description) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Key Projects
            </h2>
            <div className="space-y-2.5">
              {data.projects
                .filter((pr) => pr.name || pr.description)
                .map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-white">{proj.name}</span>
                      <span className="flex gap-2 text-[8.2pt] text-slate-400">
                        {proj.githubUrl ? (
                          <a href={toSafeHref(proj.githubUrl)} target="_blank" rel="noreferrer" className="underline">
                            GitHub
                          </a>
                        ) : null}
                        {proj.liveUrl ? (
                          <a href={toSafeHref(proj.liveUrl)} target="_blank" rel="noreferrer" className="underline">
                            Live
                          </a>
                        ) : null}
                      </span>
                    </div>
                    {proj.techStack ? <p className="text-[8.2pt]" style={{ color: accent }}>{proj.techStack}</p> : null}
                    <p className="mt-0.5 text-[9pt] text-slate-200">{proj.description}</p>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.skills.some((s) => s.skillCategory || s.skills) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Core Competencies
            </h2>
            <div className="space-y-2">
              {data.skills
                .filter((s) => s.skillCategory || s.skills)
                .map((s, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-1.5">
                    {s.skillCategory ? (
                      <span className="mr-1 text-[8.5pt] font-semibold text-white">
                        {s.skillCategory}:
                      </span>
                    ) : null}
                    {parseSkillTags(s.skills).map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[8pt] text-slate-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.education.some((e) => e.institution || e.degree) ? (
          <section className="resume-section">
            <h2 className="mb-2 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Education
            </h2>
            <div className="space-y-2">
              {data.education
                .filter((e) => e.institution || e.degree)
                .map((edu, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <div>
                      <p className="font-bold text-white">{edu.institution}</p>
                      <p className="text-[8.8pt] text-slate-300">
                        {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                        {edu.cgpa ? ` · CGPA: ${edu.cgpa}` : ""}
                      </p>
                    </div>
                    <span className="text-[8.2pt] text-slate-400">
                      {formatDateRange(edu.startDate, edu.endDate)}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        ) : null}

        {data.certifications.some((c) => c.name || c.issuer) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Certifications
            </h2>
            <ul className="space-y-1 text-[8.9pt] text-slate-200">
              {data.certifications
                .filter((c) => c.name || c.issuer)
                .map((c, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span>
                      <strong className="text-white">{c.name}</strong>
                      {c.issuer ? ` — ${c.issuer}` : ""}
                    </span>
                    <span className="text-slate-400">{c.date}</span>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {data.achievements.some((a) => a.title || a.description) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Achievements
            </h2>
            <ul className="list-disc space-y-1 pl-4 text-[8.9pt] text-slate-200">
              {data.achievements
                .filter((a) => a.title || a.description)
                .map((a, idx) => (
                  <li key={idx}>
                    <strong className="text-white">{a.title}</strong>
                    {a.title && a.description ? ": " : ""}
                    {a.description}
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {data.positions.some((pos) => pos.role || pos.organization) ? (
          <section className="resume-section">
            <h2 className="mb-1.5 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Leadership
            </h2>
            <div className="space-y-1.5 text-[8.9pt] text-slate-200">
              {data.positions
                .filter((pos) => pos.role || pos.organization)
                .map((pos, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between gap-2">
                      <strong className="text-white">
                        {pos.role}
                        {pos.organization ? ` — ${pos.organization}` : ""}
                      </strong>
                      <span className="text-slate-400">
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
            <h2 className="mb-1 border-b border-slate-800 pb-1 text-[8.8pt] font-bold uppercase tracking-widest" style={{ color: accent }}>
              Languages
            </h2>
            <p className="text-[8.9pt] text-slate-200">
              {data.languages
                .filter((l) => l.language)
                .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
                .join("  ·  ")}
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
