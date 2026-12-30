import mammoth from "mammoth";
import { extractText } from "unpdf";
import { KNOWN_SKILLS, tokenize } from "@/lib/ats-scorer";
import type { ExtractedResumeInfo } from "@/features/ats/types";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function extractAutofillInfo(
  rawText: string,
  fileName: string
): ExtractedResumeInfo {
  const text = rawText.replace(/\u0000/g, "").trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
  const phoneMatch = text.match(/(?:\+?\d[\d\s\-()]{7,}\d)/);

  // Heuristic for name: first short line without email/phone/digits
  const nameLine =
    lines.find(
      (l) =>
        l.length >= 3 &&
        l.length <= 50 &&
        !l.includes("@") &&
        !/\d{3,}/.test(l) &&
        !/^(resume|curriculum vitae|cv)$/i.test(l)
    ) ?? "";

  // Heuristic for job title: line after name if short and looks like a title
  let jobTitle = "";
  if (nameLine) {
    const nameIdx = lines.indexOf(nameLine);
    const candidate = lines[nameIdx + 1] ?? "";
    if (
      candidate.length >= 3 &&
      candidate.length <= 60 &&
      !candidate.includes("@") &&
      !/\d{5,}/.test(candidate) &&
      !/^(summary|profile|experience|education|skills)/i.test(candidate)
    ) {
      jobTitle = candidate;
    }
  }

  const tokenSet = new Set(tokenize(text));
  const lower = text.toLowerCase();
  const skills = KNOWN_SKILLS.filter((skill) =>
    skill.includes(" ") ? lower.includes(skill) : tokenSet.has(skill)
  ).slice(0, 25);

  return {
    text,
    fileName,
    name: nameLine,
    jobTitle,
    email: emailMatch?.[0] ?? "",
    phone: phoneMatch?.[0]?.trim() ?? "",
    skills,
  };
}

export async function extractResumeFromFile(
  file: File
): Promise<ExtractedResumeInfo> {
  if (file.size === 0) {
    throw new Error("The uploaded file is empty.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum allowed size is 5 MB.");
  }

  const fileName = file.name || "resume";
  const lowerName = fileName.toLowerCase();
  const isPdf =
    file.type === "application/pdf" || lowerName.endsWith(".pdf");
  const isDocx =
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lowerName.endsWith(".docx");

  if (!isPdf && !isDocx) {
    throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");
  }

  const arrayBuffer = await file.arrayBuffer();
  let extractedText = "";

  if (isPdf) {
    const pdfResult = await extractText(new Uint8Array(arrayBuffer), {
      mergePages: true,
    });
    extractedText = Array.isArray(pdfResult.text)
      ? pdfResult.text.join("\n")
      : pdfResult.text;
  } else {
    const buffer = Buffer.from(arrayBuffer);
    const docxResult = await mammoth.extractRawText({ buffer });
    extractedText = docxResult.value ?? "";
  }

  const cleaned = extractedText.replace(/\s+/g, " ").trim();
  if (cleaned.length < 20) {
    throw new Error(
      isPdf
        ? "No readable text found in this PDF. It looks like a scanned image PDF — please upload a text-based PDF or DOCX file."
        : "No readable text found in this DOCX file."
    );
  }

  return extractAutofillInfo(extractedText, fileName);
}
