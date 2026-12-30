import { z } from "zod";

export const templateTypeSchema = z.enum([
  "modern",
  "ats-friendly",
  "minimal",
  "executive",
]);

export const documentStatusSchema = z.enum(["draft", "completed"]);

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(120).optional(),
  templateType: templateTypeSchema.optional(),
  themeColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid color hex code.")
    .optional(),
});

export const personalInfoSchema = z.object({
  firstName: z.string().max(100).default(""),
  lastName: z.string().max(100).default(""),
  jobTitle: z.string().max(150).default(""),
  email: z.string().max(200).default(""),
  phone: z.string().max(60).default(""),
  address: z.string().max(200).default(""),
  linkedin: z.string().max(300).default(""),
  github: z.string().max(300).default(""),
  portfolio: z.string().max(300).default(""),
  summary: z.string().max(3000).default(""),
});

export const experienceItemSchema = z.object({
  companyName: z.string().max(150).default(""),
  jobTitle: z.string().max(150).default(""),
  startDate: z.string().max(40).default(""),
  endDate: z.string().max(40).default(""),
  currentlyWorking: z.boolean().default(false),
  responsibilities: z.string().max(4000).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const educationItemSchema = z.object({
  institution: z.string().max(200).default(""),
  degree: z.string().max(150).default(""),
  fieldOfStudy: z.string().max(150).default(""),
  startDate: z.string().max(40).default(""),
  endDate: z.string().max(40).default(""),
  cgpa: z.string().max(40).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const skillItemSchema = z.object({
  skillCategory: z.string().max(100).default(""),
  skills: z.string().max(1000).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const projectItemSchema = z.object({
  name: z.string().max(150).default(""),
  description: z.string().max(3000).default(""),
  techStack: z.string().max(500).default(""),
  githubUrl: z.string().max(300).default(""),
  liveUrl: z.string().max(300).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const certificationItemSchema = z.object({
  name: z.string().max(200).default(""),
  issuer: z.string().max(150).default(""),
  date: z.string().max(40).default(""),
  credentialUrl: z.string().max(300).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const achievementItemSchema = z.object({
  title: z.string().max(200).default(""),
  description: z.string().max(1500).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const positionItemSchema = z.object({
  role: z.string().max(150).default(""),
  organization: z.string().max(150).default(""),
  startDate: z.string().max(40).default(""),
  endDate: z.string().max(40).default(""),
  description: z.string().max(2000).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const languageItemSchema = z.object({
  language: z.string().max(80).default(""),
  proficiency: z.string().max(80).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateDocumentSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(120).optional(),
  status: documentStatusSchema.optional(),
  templateType: templateTypeSchema.optional(),
  themeColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid color hex code.")
    .optional(),
  isPublic: z.boolean().optional(),
  personalInfo: personalInfoSchema.optional(),
  experience: z.array(experienceItemSchema).max(30).optional(),
  education: z.array(educationItemSchema).max(20).optional(),
  skills: z.array(skillItemSchema).max(30).optional(),
  projects: z.array(projectItemSchema).max(30).optional(),
  certifications: z.array(certificationItemSchema).max(30).optional(),
  achievements: z.array(achievementItemSchema).max(30).optional(),
  positions: z.array(positionItemSchema).max(20).optional(),
  languages: z.array(languageItemSchema).max(20).optional(),
});

export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
