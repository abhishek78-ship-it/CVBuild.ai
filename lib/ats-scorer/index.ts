import type { AtsAnalysisResult } from "@/features/ats/types";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "from",
  "has", "have", "in", "into", "is", "it", "of", "on", "or", "our", "that",
  "the", "their", "them", "they", "this", "to", "was", "we", "were", "will",
  "with", "you", "your", "about", "above", "after", "all", "also", "any",
  "because", "been", "before", "being", "between", "both", "can", "could",
  "do", "does", "done", "each", "few", "more", "most", "must", "not", "now",
  "only", "other", "over", "same", "should", "so", "some", "such", "than",
  "then", "there", "these", "those", "through", "up", "very", "what", "when",
  "where", "which", "while", "who", "would", "able", "across", "looking",
  "role", "team", "work", "working", "strong", "good", "great", "plus",
  "years", "year", "experience", "including", "using", "based", "well",
  "required", "requirements", "preferred", "responsibilities", "job",
  "company", "candidate", "skills", "knowledge", "ability", "environment",
]);

const ALIAS_MAP: Record<string, string> = {
  js: "javascript",
  "java script": "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  "react.js": "react",
  reactjs: "react",
  react: "react",
  "next.js": "nextjs",
  nextjs: "nextjs",
  "node.js": "nodejs",
  nodejs: "nodejs",
  node: "nodejs",
  py: "python",
  python3: "python",
  python: "python",
  postgres: "postgresql",
  postgresql: "postgresql",
  mongo: "mongodb",
  mongodb: "mongodb",
  k8s: "kubernetes",
  kubernetes: "kubernetes",
  gcp: "google cloud",
  "amazon web services": "aws",
  aws: "aws",
  "c++": "cpp",
  cpp: "cpp",
  "c#": "csharp",
  csharp: "csharp",
  "ci/cd": "cicd",
  cicd: "cicd",
  "rest api": "rest",
  restful: "rest",
  html5: "html",
  css3: "css",
  tailwind: "tailwindcss",
  tailwindcss: "tailwindcss",
  ml: "machine learning",
  ai: "artificial intelligence",
  db: "database",
  sql: "sql",
  mysql: "mysql",
  sqlite: "sqlite",
  git: "git",
  docker: "docker",
  linux: "linux",
  java: "java",
  express: "expressjs",
  expressjs: "expressjs",
  "express.js": "expressjs",
  graphql: "graphql",
  redux: "redux",
  redis: "redis",
  jest: "jest",
  cypress: "cypress",
  figma: "figma",
  drizzle: "drizzle",
  prisma: "prisma",
};

export const KNOWN_SKILLS = Array.from(new Set(Object.values(ALIAS_MAP))).concat([
  "go",
  "rust",
  "angular",
  "vue",
  "svelte",
  "django",
  "flask",
  "fastapi",
  "spring",
  "azure",
  "firebase",
  "supabase",
  "vitest",
  "playwright",
  "webpack",
  "vite",
  "pandas",
  "numpy",
  "tensorflow",
  "pytorch",
  "agile",
  "scrum",
]);

const ACTION_VERBS = [
  "built", "created", "developed", "designed", "implemented", "improved",
  "increased", "reduced", "optimized", "led", "managed", "launched",
  "automated", "architected", "delivered", "deployed", "integrated",
  "engineered", "streamlined", "resolved", "migrated", "scaled",
  "collaborated", "mentored", "analyzed", "achieved", "accelerated",
];

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizeTerm(raw: string): string {
  const lower = raw.toLowerCase().trim().replace(/[.,;:!?()[\]{}]+$/g, "");
  return ALIAS_MAP[lower] ?? lower;
}

export function tokenize(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/\bnext\.js\b/g, "nextjs")
    .replace(/\breact\.js\b/g, "reactjs")
    .replace(/\bnode\.js\b/g, "nodejs")
    .replace(/\bexpress\.js\b/g, "expressjs")
    .replace(/\bci\/cd\b/g, "cicd")
    .replace(/\bc\+\+/g, "cpp")
    .replace(/\bc#/g, "csharp")
    .replace(/[^a-z0-9+#./\-\s]/g, " ");

  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  const result: string[] = [];
  for (const token of rawTokens) {
    const norm = normalizeTerm(token);
    if (norm.length < 2) continue;
    if (STOP_WORDS.has(norm)) continue;
    result.push(norm);
  }
  return result;
}

function extractKeywords(text: string, maxCount = 40): string[] {
  const tokens = tokenize(text);
  const counts = new Map<string, number>();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, maxCount)
    .map(([term]) => term);
}

function detectSkillsInText(text: string): string[] {
  const lower = text.toLowerCase();
  const tokenSet = new Set(tokenize(text));
  const found = new Set<string>();

  for (const [alias, canonical] of Object.entries(ALIAS_MAP)) {
    if (alias.includes(" ")) {
      if (lower.includes(alias)) found.add(canonical);
    } else if (tokenSet.has(canonical) || tokenSet.has(alias)) {
      found.add(canonical);
    }
  }
  for (const skill of KNOWN_SKILLS) {
    if (skill.includes(" ")) {
      if (lower.includes(skill)) found.add(skill);
    } else if (tokenSet.has(skill)) {
      found.add(skill);
    }
  }
  return Array.from(found).sort();
}

export interface ScoreResumeInput {
  resumeText: string;
  jobTitle?: string;
  jobDescription: string;
  skillsOverride?: string[];
}

export function scoreResumeAgainstJd(input: ScoreResumeInput): AtsAnalysisResult {
  const resumeText = input.resumeText.trim();
  const jdText = input.jobDescription.trim();
  const jobTitle = (input.jobTitle ?? "").trim();

  const resumeTokens = new Set(tokenize(resumeText));
  const words = resumeText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Keyword match
  const jdKeywords = extractKeywords(jdText, 40);
  const matchedKeywords = jdKeywords.filter((kw) => resumeTokens.has(kw));
  const missingKeywords = jdKeywords.filter((kw) => !resumeTokens.has(kw));
  const keywordMatch =
    jdKeywords.length > 0
      ? clampScore((matchedKeywords.length / jdKeywords.length) * 100)
      : 100;

  // 2. Skills match
  const jdSkills = detectSkillsInText(`${jobTitle} ${jdText}`);
  const resumeSkillsSet = new Set([
    ...detectSkillsInText(resumeText),
    ...(input.skillsOverride ?? []).map((s) => normalizeTerm(s)),
  ]);
  const matchedSkills = jdSkills.filter((sk) => resumeSkillsSet.has(sk));
  const missingSkills = jdSkills.filter((sk) => !resumeSkillsSet.has(sk));
  const skillsMatch =
    jdSkills.length > 0
      ? clampScore((matchedSkills.length / jdSkills.length) * 100)
      : keywordMatch;

  // 3. Structure (contact, summary, experience/projects, education, skills)
  const lower = resumeText.toLowerCase();
  let structure = 0;
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText);
  const hasPhone = /(?:\+?\d[\d\s\-()]{7,}\d)/.test(resumeText);
  if (hasEmail) structure += 12;
  if (hasPhone) structure += 8;
  if (/\b(summary|profile|objective|about)\b/i.test(lower)) structure += 15;
  if (/\b(experience|employment|internship|work history|projects?)\b/i.test(lower)) {
    structure += 25;
  }
  if (/\b(education|academic|university|college|b\.?tech|bachelor|master)\b/i.test(lower)) {
    structure += 20;
  }
  if (/\b(skills|technologies|technical skills|competencies)\b/i.test(lower)) {
    structure += 20;
  }
  structure = clampScore(structure);

  // 4. Formatting (starts at 100; deduct for issues)
  let formatting = 100;
  const lines = resumeText.split(/\r?\n/);
  const nonAsciiOdd = (resumeText.match(/[^\x09\x0A\x0D\x20-\x7E\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u00B7]/g) ?? []).length;
  if (wordCount < 50) formatting -= 25;
  if (nonAsciiOdd > 8) formatting -= Math.min(20, nonAsciiOdd);
  const veryLongLines = lines.filter((l) => l.trim().length > 180).length;
  if (veryLongLines > 3) formatting -= Math.min(20, veryLongLines * 3);
  const multiColumnHints = lines.filter((l) => /\S\s{6,}\S/.test(l)).length;
  if (multiColumnHints > 4) formatting -= Math.min(20, multiColumnHints * 2);
  formatting = clampScore(formatting);

  // 5. Title & experience relevance (15% of JD match)
  const titleTokens = tokenize(jobTitle);
  const titleRelevance =
    titleTokens.length > 0
      ? (titleTokens.filter((t) => resumeTokens.has(t)).length / titleTokens.length) * 100
      : keywordMatch;
  const jdMatch = clampScore(
    skillsMatch * 0.5 + keywordMatch * 0.35 + titleRelevance * 0.15
  );

  // 6. Content quality & Overall quality
  const actionVerbCount = ACTION_VERBS.filter((v) => resumeTokens.has(v)).length;
  const metricMatches = (resumeText.match(/\b\d+(?:\.\d+)?%|\$\d+|\b\d+\+\b|\b\d+x\b/gi) ?? []).length;
  let contentScore = 30;
  if (wordCount >= 200 && wordCount <= 900) contentScore += 30;
  else if (wordCount >= 100 && wordCount <= 1200) contentScore += 18;
  else contentScore += 8;
  contentScore += Math.min(20, actionVerbCount * 4);
  contentScore += Math.min(20, metricMatches * 5);
  contentScore = clampScore(contentScore);

  const overallQuality = clampScore(
    structure * 0.4 + formatting * 0.3 + contentScore * 0.3
  );

  // Suggestions
  const suggestions: string[] = [];
  if (missingSkills.length > 0) {
    suggestions.push(
      `Add missing relevant skills where truthful: ${missingSkills.slice(0, 6).join(", ")}.`
    );
  }
  if (missingKeywords.length > 0 && keywordMatch < 75) {
    suggestions.push(
      `Incorporate job description keywords naturally: ${missingKeywords.slice(0, 6).join(", ")}.`
    );
  }
  if (!hasEmail || !hasPhone) {
    suggestions.push("Include both a clear email address and phone number in your header.");
  }
  if (!/\b(summary|profile|objective)\b/i.test(lower)) {
    suggestions.push("Add a concise Summary section tailored to the target role.");
  }
  if (actionVerbCount < 3) {
    suggestions.push("Start experience bullets with strong action verbs (e.g., Built, Improved, Led, Reduced).");
  }
  if (metricMatches < 2) {
    suggestions.push("Quantify impact with real numbers (e.g., percentages, user counts, or time saved).");
  }
  if (veryLongLines > 3) {
    suggestions.push("Break very long paragraphs into short, scannable bullet points.");
  }
  if (suggestions.length === 0) {
    suggestions.push("Strong alignment! Double-check dates, links, and formatting before applying.");
  }

  return {
    scores: {
      keywordMatch,
      skillsMatch,
      structure,
      formatting,
      jdMatch,
      overallQuality,
    },
    matchedKeywords: matchedKeywords.slice(0, 30),
    missingKeywords: missingKeywords.slice(0, 30),
    matchedSkills,
    missingSkills,
    suggestions,
    wordCount,
  };
}
