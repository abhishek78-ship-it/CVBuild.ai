import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scoreResumeAgainstJd, normalizeTerm } from "./index";

describe("ats-scorer", () => {
  it("normalizes common technology aliases", () => {
    assert.equal(normalizeTerm("JS"), "javascript");
    assert.equal(normalizeTerm("JavaScript"), "javascript");
    assert.equal(normalizeTerm("ts"), "typescript");
    assert.equal(normalizeTerm("k8s"), "kubernetes");
    assert.equal(normalizeTerm("React.js"), "react");
  });

  it("is deterministic (same input always gives same score)", () => {
    const input = {
      resumeText: `
        Alex Sharma
        alex@example.com | +91 9876543210
        Summary
        Full-stack developer skilled in JS, TS, React, Next.js, SQL, and Docker.
        Experience
        Built responsive web apps and reduced load time by 40% for 5,000+ users.
        Improved API latency by 25% using caching and PostgreSQL indexing.
        Education
        B.Tech Computer Science, 2025
        Skills
        JavaScript, TypeScript, React, Next.js, SQL, PostgreSQL, Docker, Git
      `,
      jobTitle: "Frontend Developer",
      jobDescription:
        "Looking for a Frontend Developer with strong JavaScript, TypeScript, React, Next.js, and Docker experience.",
    };

    const run1 = scoreResumeAgainstJd(input);
    const run2 = scoreResumeAgainstJd(input);
    assert.deepEqual(run1, run2);
    assert.ok(run1.scores.skillsMatch === 100);
    assert.ok(run1.scores.jdMatch >= 80);
    assert.ok(run1.scores.structure >= 90);
  });

  it("detects missing skills and lower scores for mismatched resumes", () => {
    const res = scoreResumeAgainstJd({
      resumeText: "Chef with experience in Italian cooking and kitchen management.",
      jobTitle: "Backend Engineer",
      jobDescription: "Required skills: Python, Django, PostgreSQL, Docker, Kubernetes, AWS.",
    });

    assert.equal(res.scores.skillsMatch, 0);
    assert.ok(res.missingSkills.includes("python"));
    assert.ok(res.missingSkills.includes("kubernetes"));
    assert.ok(res.suggestions.length > 0);
  });
});
