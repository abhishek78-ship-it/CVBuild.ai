export type TemplateType = "modern" | "ats-friendly" | "minimal" | "executive";
export type DocumentStatus = "draft" | "completed";

export const TEMPLATE_OPTIONS: Array<{
  value: TemplateType;
  label: string;
  description: string;
  bestFor: string;
}> = [
  {
    value: "ats-friendly",
    label: "ATS-Friendly",
    description: "Single column, no graphics",
    bestFor: "Corporate roles",
  },
  {
    value: "modern",
    label: "Modern Professional",
    description: "Dark accent sidebar",
    bestFor: "Tech and design",
  },
  {
    value: "minimal",
    label: "Minimal Classic",
    description: "Clean and simple",
    bestFor: "Finance and academia",
  },
  {
    value: "executive",
    label: "Executive Dark",
    description: "Dark theme",
    bestFor: "Senior roles",
  },
];

export const THEME_COLORS = [
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Slate", value: "#334155" },
  { name: "Emerald", value: "#059669" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Crimson", value: "#b91c1c" },
  { name: "Teal", value: "#0d9488" },
] as const;

export interface PersonalInfoData {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
}

export interface ExperienceItem {
  companyName: string;
  jobTitle: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string;
  sortOrder: number;
}

export interface EducationItem {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  cgpa: string;
  sortOrder: number;
}

export interface SkillItem {
  skillCategory: string;
  skills: string;
  sortOrder: number;
}

export interface ProjectItem {
  name: string;
  description: string;
  techStack: string;
  githubUrl: string;
  liveUrl: string;
  sortOrder: number;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
  sortOrder: number;
}

export interface AchievementItem {
  title: string;
  description: string;
  sortOrder: number;
}

export interface PositionItem {
  role: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
  sortOrder: number;
}

export interface LanguageItem {
  language: string;
  proficiency: string;
  sortOrder: number;
}

export interface ResumeSummaryItem {
  documentId: string;
  title: string;
  status: DocumentStatus;
  templateType: TemplateType;
  themeColor: string;
  isPublic: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  fullName: string;
  jobTitle: string;
}

export interface ResumeDocument extends ResumeSummaryItem {
  personalInfo: PersonalInfoData;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  positions: PositionItem[];
  languages: LanguageItem[];
}

export function getEmptyPersonalInfo(): PersonalInfoData {
  return {
    firstName: "",
    lastName: "",
    jobTitle: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    github: "",
    portfolio: "",
    summary: "",
  };
}
