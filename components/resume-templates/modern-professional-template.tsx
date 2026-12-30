import type { ResumeDocument } from "@/features/document/types";
import {
  cleanUrlLabel,
  formatDateRange,
  parseSkillTags,
  toBullets,
  toSafeHref,
} from "./helpers";

export function ModernProfessionalTemplate({ data }: { data: ResumeDocument }) {
  const p = data.personalInfo;
  const fullName = [p.firstName, p.lastName].filter(Boolean).join(" ").trim();
  const accent = data.themeColor || "#1e3a8a";

  const contacts = [
    p.email ? { label: p.email, href: `mailto:${p.email}` } : null,
    p.phone ? { label: p.phone, href: `tel:${p.phone}` } : null,
    p.address ? { label: p.address, href: "" } : null,
    p.linkedin ? { label: cleanUrlLabel(p.linkedin), href: toSafeHref(p.linkedin) } : null,
    p.github ? { label: cleanUrlLabel(p.github), href: toSafeHref(p.github) } : null,
    p.portfolio ? { label: cleanUrlLabel(p.portfolio), href: toSafeHref(p.portfolio) } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  const hasSkills = data.skills.some((s) => s.skillCategory || s.skills);
  const hasLanguages = data.languages.some((l) => l.language);
  const hasCerts = data.certifications.some((c) => c.name || c.issuer);
  const hasExp = data.experience.some((e) => e.companyName || e.jobTitle || e.responsibilities);
  const hasProjects = data.projects.some((pr) => pr.name || pr.description);
  const hasEdu = data.education.some((e) => e.institution || e.degree);
  const hasAchievements = data.achievements.some((a) => a.title || a.description);
  const hasPositions = data.positions.some((pos) => pos.role || pos.organization);

  return (
    <div className="grid min-h-[297mm] grid-cols-[68mm_1fr] bg-white text-[9.5pt] leading-[1.42] text-slate-900">
      {/* Dark Accent Sidebar */}
      <aside
        className="flex flex-col gap-5 px-5 py-7 text-white"
        style={{ backgroundColor: accent }}
      >
        <div>
          <h1 className="text-[17pt] font-bold leading-tight tracking-tight">
            {fullName || "Your Name"}
          </h1>
          {p.jobTitle ? (
            <p className="mt-1 text-[9.5pt] font-medium text-white/85">
              {p.jobTitle}
            </p>
          ) : null}
        </div>

        {contacts.length > 0 ? (
          <section className="resume-section space-y-1.5 border-t border-white/25 pt-4">
            <h2 className="text-[8pt] font-bold uppercase tracking-widest text-white/75">
              Contact
            </h2>
            <ul className="space-y-1 text-[8.4pt] break-all text-white/95">
              {contacts.map((c, idx) => (
                <li key={idx}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noreferrer" className="hover:underline">
                      {c.label}
                    </a>
                  ) : (
                    c.label
                  )}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {hasSkills ? (
          <section className="resume-section space-y-2 border-t border-white/25 pt-4">
            <h2 className="text-[8pt] font-bold uppercase tracking-widest text-white/75">
              Skills
            </h2>
            <div className="space-y-2.5">
              {data.skills.map((s, idx) => {
                if (!s.skillCategory && !s.skills) return null;
                const tags = parseSkillTags(s.skills);
                return (
                  <div key={idx}>
                    {s.skillCategory ? (
                      <p className="text-[8.3pt] font-semibold text-white">
                        {s.skillCategory}
                      </p>
                    ) : null}
                    <div className="mt-1 flex flex-wrap gap-1">
                      {tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="rounded bg-white/15 px-1.5 py-0.5 text-[7.8pt] text-white"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {hasLanguages ? (
          <section className="resume-section space-y-1.5 border-t border-white/25 pt-4">
            <h2 className="text-[8pt] font-bold uppercase tracking-widest text-white/75">
              Languages
            </h2>
            <ul className="space-y-1 text-[8.4pt]">
              {data.languages
                .filter((l) => l.language)
                .map((l, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span>{l.language}</span>
                    <span className="text-white/75">{l.proficiency}</span>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {hasCerts ? (
          <section className="resume-section space-y-1.5 border-t border-white/25 pt-4">
            <h2 className="text-[8pt] font-bold uppercase tracking-widest text-white/75">
              Certifications
            </h2>
            <ul className="space-y-1.5 text-[8.2pt]">
              {data.certifications
                .filter((c) => c.name || c.issuer)
                .map((c, idx) => (
                  <li key={idx}>
                    <p className="font-semibold text-white">{c.name}</p>
                    <p className="text-white/75">
                      {[c.issuer, c.date].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}
      </aside>

      {/* Main Content */}
      <main className="space-y-5 px-7 py-7">
        {p.summary.trim() ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 text-[9pt] font-bold uppercase tracking-widest"
              style={{ color: accent }}
            >
              Profile
            </h2>
            <p className="whitespace-pre-line text-[9.2pt] text-slate-700">
              {p.summary.trim()}
            </p>
          </section>
        ) : null}

        {hasExp ? (
          <section className="resume-section">
            <h2
              className="mb-2 border-b pb-1 text-[9pt] font-bold uppercase tracking-widest"
              style={{ color: accent, borderColor: "#e2e8f0" }}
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
                      <p className="font-bold text-slate-900">
                        {exp.jobTitle || "Role"}
                        {exp.companyName ? (
                          <span className="font-normal text-slate-600">
                            {" "}
                            · {exp.companyName}
                          </span>
                        ) : null}
                      </p>
                      {dates ? <span className="text-[8.2pt] text-slate-500">{dates}</span> : null}
                    </div>
                    {bullets.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[8.9pt] text-slate-700">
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

        {hasProjects ? (
          <section className="resume-section">
            <h2
              className="mb-2 border-b pb-1 text-[9pt] font-bold uppercase tracking-widest"
              style={{ color: accent, borderColor: "#e2e8f0" }}
            >
              Projects
            </h2>
            <div className="space-y-2.5">
              {data.projects.map((proj, idx) => {
                if (!proj.name && !proj.description) return null;
                const bullets = toBullets(proj.description);
                return (
                  <div key={idx}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-slate-900">{proj.name}</span>
                      <span className="flex gap-2 text-[8pt] text-slate-500">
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
                    {proj.techStack ? (
                      <p className="text-[8.2pt] font-medium" style={{ color: accent }}>
                        {proj.techStack}
                      </p>
                    ) : null}
                    {bullets.length > 0 ? (
                      <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[8.9pt] text-slate-700">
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

        {hasEdu ? (
          <section className="resume-section">
            <h2
              className="mb-2 border-b pb-1 text-[9pt] font-bold uppercase tracking-widest"
              style={{ color: accent, borderColor: "#e2e8f0" }}
            >
              Education
            </h2>
            <div className="space-y-2">
              {data.education.map((edu, idx) => {
                if (!edu.institution && !edu.degree) return null;
                const dates = formatDateRange(edu.startDate, edu.endDate);
                return (
                  <div key={idx} className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{edu.institution}</p>
                      <p className="text-[8.8pt] text-slate-600">
                        {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                        {edu.cgpa ? ` · CGPA: ${edu.cgpa}` : ""}
                      </p>
                    </div>
                    {dates ? <span className="text-[8.2pt] text-slate-500">{dates}</span> : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {hasAchievements ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-1 text-[9pt] font-bold uppercase tracking-widest"
              style={{ color: accent, borderColor: "#e2e8f0" }}
            >
              Achievements
            </h2>
            <ul className="list-disc space-y-1 pl-4 text-[8.9pt] text-slate-700">
              {data.achievements
                .filter((a) => a.title || a.description)
                .map((a, idx) => (
                  <li key={idx}>
                    {a.title ? <span className="font-semibold text-slate-900">{a.title}</span> : null}
                    {a.title && a.description ? ": " : ""}
                    {a.description}
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {hasPositions ? (
          <section className="resume-section">
            <h2
              className="mb-1.5 border-b pb-1 text-[9pt] font-bold uppercase tracking-widest"
              style={{ color: accent, borderColor: "#e2e8f0" }}
            >
              Leadership
            </h2>
            <div className="space-y-2">
              {data.positions
                .filter((pos) => pos.role || pos.organization)
                .map((pos, idx) => (
                  <div key={idx}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {pos.role}
                        {pos.organization ? ` · ${pos.organization}` : ""}
                      </span>
                      <span className="text-[8.2pt] text-slate-500">
                        {formatDateRange(pos.startDate, pos.endDate)}
                      </span>
                    </div>
                    {pos.description ? (
                      <p className="text-[8.8pt] text-slate-700">{pos.description}</p>
                    ) : null}
                  </div>
                ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
