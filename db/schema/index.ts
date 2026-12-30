import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: text("user_id").notNull().unique(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    picture: text("picture").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)]
);

export const document = sqliteTable("document", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  documentId: text("document_id").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.userId, { onDelete: "cascade" }),
  title: text("title").notNull().default("Untitled Resume"),
  status: text("status", { enum: ["draft", "completed"] })
    .notNull()
    .default("draft"),
  templateType: text("template_type", {
    enum: ["modern", "ats-friendly", "minimal", "executive"],
  })
    .notNull()
    .default("ats-friendly"),
  themeColor: text("theme_color").notNull().default("#2563eb"),
  isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
  isDeleted: integer("is_deleted", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const personalInfo = sqliteTable("personal_info", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .unique()
    .references(() => document.documentId, { onDelete: "cascade" }),
  firstName: text("first_name").notNull().default(""),
  lastName: text("last_name").notNull().default(""),
  jobTitle: text("job_title").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  address: text("address").notNull().default(""),
  linkedin: text("linkedin").notNull().default(""),
  github: text("github").notNull().default(""),
  portfolio: text("portfolio").notNull().default(""),
  summary: text("summary").notNull().default(""),
});

export const experience = sqliteTable("experience", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  companyName: text("company_name").notNull().default(""),
  jobTitle: text("job_title").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  currentlyWorking: integer("currently_working", { mode: "boolean" })
    .notNull()
    .default(false),
  responsibilities: text("responsibilities").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const education = sqliteTable("education", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  institution: text("institution").notNull().default(""),
  degree: text("degree").notNull().default(""),
  fieldOfStudy: text("field_of_study").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  cgpa: text("cgpa").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const skills = sqliteTable("skills", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  skillCategory: text("skill_category").notNull().default(""),
  skills: text("skills").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  description: text("description").notNull().default(""),
  techStack: text("tech_stack").notNull().default(""),
  githubUrl: text("github_url").notNull().default(""),
  liveUrl: text("live_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const certifications = sqliteTable("certifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  issuer: text("issuer").notNull().default(""),
  date: text("date").notNull().default(""),
  credentialUrl: text("credential_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const achievements = sqliteTable("achievements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const positions = sqliteTable("positions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  role: text("role").notNull().default(""),
  organization: text("organization").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const languages = sqliteTable("languages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: text("doc_id")
    .notNull()
    .references(() => document.documentId, { onDelete: "cascade" }),
  language: text("language").notNull().default(""),
  proficiency: text("proficiency").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const atsReports = sqliteTable("ats_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reportId: text("report_id").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.userId, { onDelete: "cascade" }),
  resumeTitle: text("resume_title").notNull().default("Uploaded Resume"),
  jobTitle: text("job_title").notNull().default(""),
  overallScore: integer("overall_score").notNull(),
  analysisData: text("analysis_data").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
