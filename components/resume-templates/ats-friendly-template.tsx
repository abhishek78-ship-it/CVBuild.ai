import type { ResumeDocument } from "@/features/document/types";
import {
  cleanUrlLabel,
  formatDateRange,
  toBullets,
  toSafeHref,
} from "./helpers";

export function AtsFriendlyTemplate({ data }: { data: ResumeDocument }) {
  const p = data.personalInfo;
  const fullName = [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
  const accent = data.themeColor || "#1f2937";

  const contacts = [
    p.email ? { label: p.email, href: `mailto:${p.email}` } : null,
    p.phone ? { label: p.phone, href: `tel:${p.phone}` } : null,
    p.address ? { label: p.address, href: "" } : null,
    p.linkedin ? { label: cleanUrlLabel(p.linkedin), href: toSafeHref(p.linkedin) } : null,
    p.github ? { label: cleanUrlLabel(p.github), href: toSafeHref(p.github) } : null,
    p.portfolio ? { label: cleanUrlLabel(p.portfolio), href: toSafeHref(p.portfolio) } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  const hasExp = data.experience.some((e) => e.companyName || e.jobTitle || e.responsibilities);
  const hasEdu = data.education.some((e) => e.institution || e.degree || e.fieldOfStudy);
  const hasSkills = data.skills.some((s) => s.skillCategory || s.skills);
  const hasProjects = data.projects.some((pr) => pr.name || pr.description || pr.techStack);
  const hasCerts = data.certifications.some((c) => c.name || c.issuer);
  const hasAchievements = data.achievements.some((a) => a.title || a.description);
  const hasPositions = data.positions.some((pos) => pos.role || pos.organization);
  const hasLanguages = data.languages.some((l) => l.language);

  return (
    <div className="min-h-[297mm] bg-white px-[14mm] py-[12mm] text-[10pt] leading-[1.42] text-slate-900">
      {/* Header */}
      <header className="border-b-2 pb-3 text-center" style={{ borderColor: accent }}>
        <h1 className="text-[20pt] font-bold tracking-tight text-slate-950">
          {fullName || "Your Name"}
        </h1>
        {p.jobTitle ? (
          <p className="mt-0.5 text-[11pt] font-medium" style={{ color: accent }}>
            {p.jobTitle}
          </p>
        ) : null}
        {contacts.length > 0 ? (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[8.8pt] text-slate-700">
            {contacts.map((c, idx) =>
              c.href ? (
                <a
                  key={`${c.label}-${idx}`}
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  {c.label}
                </a>
              ) : (
                <span key={`${c.label}-${idx}`}>{c.label}</span>
              )
            )}
          </div>
        ) : null}
      </header>

      <div className="mt-4 space-y-4">
        {/* Summary */}
        {p.summary.trim() ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Summary
            </h2>
            <p className="whitespace-pre-line text-[9.5pt] text-slate-800">
              {p.summary.trim()}
            </p>
          </section>
        ) : null}

        {/* Experience */}
        {hasExp ? (
          <section className="resume-section">
            <h2
              className="mb-2 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Experience
            </h2>
            <div className="space-y-3">
              {data.experience.map((exp, idx) => {
                if (!exp.companyName && !exp.jobTitle && !exp.responsibilities) return null;
                const bullets = toBullets(exp.responsibilities);
                const dates = formatDateRange(exp.startDate, exp.endDate, exp.currentlyWorking);
                return (
                  <div key={idx}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-950">
                          {exp.jobTitle || "Role"}
                        </span>
                        {exp.companyName ? (
                          <span className="text-slate-700"> — {exp.companyName}</span>
                        ) : null}
                      </div>
                      {dates ? (
                        <span className="text-[8.8pt] text-slate-600">{dates}</span>
                      ) : null}
                    </div>
                    {bullets.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[9.3pt] text-slate-800">
                        {bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Projects */}
        {hasProjects ? (
          <section className="resume-section">
            <h2
              className="mb-2 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Projects
            </h2>
            <div className="space-y-2.5">
              {data.projects.map((proj, idx) => {
                if (!proj.name && !proj.description && !proj.techStack) return null;
                const bullets = toBullets(proj.description);
                return (
                  <div key={idx}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-bold text-slate-950">
                        {proj.name || "Project"}
                      </span>
                      <div className="flex gap-2 text-[8.5pt] text-slate-600">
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
                      </div>
                    </div>
                    {proj.techStack ? (
                      <p className="text-[8.6pt] italic text-slate-600">{proj.techStack}</p>
                    ) : null}
                    {bullets.length > 1 ? (
                      <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[9.3pt] text-slate-800">
                        {bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    ) : bullets.length === 1 ? (
                      <p className="mt-0.5 text-[9.3pt] text-slate-800">{bullets[0]}</p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Education */}
        {hasEdu ? (
          <section className="resume-section">
            <h2
              className="mb-2 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Education
            </h2>
            <div className="space-y-2">
              {data.education.map((edu, idx) => {
                if (!edu.institution && !edu.degree && !edu.fieldOfStudy) return null;
                const dates = formatDateRange(edu.startDate, edu.endDate);
                const degreeLine = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ");
                return (
                  <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-950">
                        {edu.institution || "Institution"}
                      </p>
                      {degreeLine || edu.cgpa ? (
                        <p className="text-[9.2pt] text-slate-700">
                          {degreeLine}
                          {degreeLine && edu.cgpa ? " · " : ""}
                          {edu.cgpa ? `CGPA: ${edu.cgpa}` : ""}
                        </p>
                      ) : null}
                    </div>
                    {dates ? <span className="text-[8.8pt] text-slate-600">{dates}</span> : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Skills */}
        {hasSkills ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Skills
            </h2>
            <div className="space-y-1 text-[9.3pt]">
              {data.skills.map((s, idx) => {
                if (!s.skillCategory && !s.skills) return null;
                return (
                  <p key={idx}>
                    {s.skillCategory ? (
                      <span className="font-semibold text-slate-950">
                        {s.skillCategory}:{" "}
                      </span>
                    ) : null}
                    <span className="text-slate-800">{s.skills}</span>
                  </p>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Certifications */}
        {hasCerts ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Certifications
            </h2>
            <ul className="space-y-1 text-[9.3pt]">
              {data.certifications.map((c, idx) => {
                if (!c.name && !c.issuer) return null;
                return (
                  <li key={idx} className="flex flex-wrap justify-between gap-2">
                    <span>
                      <span className="font-semibold text-slate-950">{c.name}</span>
                      {c.issuer ? <span className="text-slate-700"> — {c.issuer}</span> : null}
                      {c.credentialUrl ? (
                        <>
                          {" "}
                          <a href={toSafeHref(c.credentialUrl)} target="_blank" rel="noreferrer" className="text-[8.5pt] underline text-slate-600">
                            Verify
                          </a>
                        </>
                      ) : null}
                    </span>
                    {c.date ? <span className="text-[8.8pt] text-slate-600">{c.date}</span> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {/* Achievements */}
        {hasAchievements ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Achievements
            </h2>
            <ul className="list-disc space-y-1 pl-4 text-[9.3pt] text-slate-800">
              {data.achievements.map((a, idx) => {
                if (!a.title && !a.description) return null;
                return (
                  <li key={idx}>
                    {a.title ? <span className="font-semibold text-slate-950">{a.title}</span> : null}
                    {a.title && a.description ? ": " : ""}
                    {a.description}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {/* Positions of Responsibility */}
        {hasPositions ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Positions of Responsibility
            </h2>
            <div className="space-y-2">
              {data.positions.map((pos, idx) => {
                if (!pos.role && !pos.organization) return null;
                const dates = formatDateRange(pos.startDate, pos.endDate);
                return (
                  <div key={idx}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span>
                        <span className="font-bold text-slate-950">{pos.role}</span>
                        {pos.organization ? <span className="text-slate-700"> — {pos.organization}</span> : null}
                      </span>
                      {dates ? <span className="text-[8.8pt] text-slate-600">{dates}</span> : null}
                    </div>
                    {pos.description ? (
                      <p className="mt-0.5 whitespace-pre-line text-[9.3pt] text-slate-800">
                        {pos.description}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Languages */}
        {hasLanguages ? (
          <section className="resume-section">
            <h2
              className="mb-1 border-b pb-0.5 text-[9.5pt] font-bold uppercase tracking-wider"
              style={{ color: accent, borderColor: "#cbd5e1" }}
            >
              Languages
            </h2>
            <p className="text-[9.3pt] text-slate-800">
              {data.languages
                .filter((l) => l.language)
                .map((l) =>
                  l.proficiency ? `${l.language} (${l.proficiency})` : l.language
                )
                .join(" · ")}
            </p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
