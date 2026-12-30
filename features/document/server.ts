import { and, asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { generateId } from "@/lib/utils";
import {
  getEmptyPersonalInfo,
  type ResumeDocument,
  type ResumeSummaryItem,
  type TemplateType,
} from "./types";
import type { UpdateDocumentInput } from "./schemas";

function toIso(date: Date | number | string): string {
  if (date instanceof Date) return date.toISOString();
  return new Date(date).toISOString();
}

export async function listUserDocuments(
  userId: string,
  isDeleted: boolean
): Promise<ResumeSummaryItem[]> {
  const docs = await db
    .select({
      documentId: schema.document.documentId,
      title: schema.document.title,
      status: schema.document.status,
      templateType: schema.document.templateType,
      themeColor: schema.document.themeColor,
      isPublic: schema.document.isPublic,
      isDeleted: schema.document.isDeleted,
      createdAt: schema.document.createdAt,
      updatedAt: schema.document.updatedAt,
      firstName: schema.personalInfo.firstName,
      lastName: schema.personalInfo.lastName,
      jobTitle: schema.personalInfo.jobTitle,
    })
    .from(schema.document)
    .leftJoin(
      schema.personalInfo,
      eq(schema.document.documentId, schema.personalInfo.docId)
    )
    .where(
      and(
        eq(schema.document.userId, userId),
        eq(schema.document.isDeleted, isDeleted)
      )
    )
    .orderBy(desc(schema.document.updatedAt));

  return docs.map((row) => ({
    documentId: row.documentId,
    title: row.title,
    status: row.status,
    templateType: row.templateType,
    themeColor: row.themeColor,
    isPublic: row.isPublic,
    isDeleted: row.isDeleted,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
    fullName: [row.firstName, row.lastName].filter(Boolean).join(" ").trim(),
    jobTitle: row.jobTitle ?? "",
  }));
}

export async function getFullDocumentById(
  documentId: string,
  options: { userId?: string; requirePublic?: boolean } = {}
): Promise<ResumeDocument | null> {
  const conditions = [eq(schema.document.documentId, documentId)];
  if (options.userId) {
    conditions.push(eq(schema.document.userId, options.userId));
  }
  if (options.requirePublic) {
    conditions.push(eq(schema.document.isPublic, true));
    conditions.push(eq(schema.document.isDeleted, false));
  }

  const docRows = await db
    .select()
    .from(schema.document)
    .where(and(...conditions))
    .limit(1);

  const doc = docRows[0];
  if (!doc) return null;

  const [
    personalRows,
    expRows,
    eduRows,
    skillRows,
    projectRows,
    certRows,
    achievementRows,
    positionRows,
    languageRows,
  ] = await Promise.all([
    db
      .select()
      .from(schema.personalInfo)
      .where(eq(schema.personalInfo.docId, documentId))
      .limit(1),
    db
      .select()
      .from(schema.experience)
      .where(eq(schema.experience.docId, documentId))
      .orderBy(asc(schema.experience.sortOrder), asc(schema.experience.id)),
    db
      .select()
      .from(schema.education)
      .where(eq(schema.education.docId, documentId))
      .orderBy(asc(schema.education.sortOrder), asc(schema.education.id)),
    db
      .select()
      .from(schema.skills)
      .where(eq(schema.skills.docId, documentId))
      .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.id)),
    db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.docId, documentId))
      .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id)),
    db
      .select()
      .from(schema.certifications)
      .where(eq(schema.certifications.docId, documentId))
      .orderBy(asc(schema.certifications.sortOrder), asc(schema.certifications.id)),
    db
      .select()
      .from(schema.achievements)
      .where(eq(schema.achievements.docId, documentId))
      .orderBy(asc(schema.achievements.sortOrder), asc(schema.achievements.id)),
    db
      .select()
      .from(schema.positions)
      .where(eq(schema.positions.docId, documentId))
      .orderBy(asc(schema.positions.sortOrder), asc(schema.positions.id)),
    db
      .select()
      .from(schema.languages)
      .where(eq(schema.languages.docId, documentId))
      .orderBy(asc(schema.languages.sortOrder), asc(schema.languages.id)),
  ]);

  const p = personalRows[0];
  const personalInfo = p
    ? {
        firstName: p.firstName,
        lastName: p.lastName,
        jobTitle: p.jobTitle,
        email: p.email,
        phone: p.phone,
        address: p.address,
        linkedin: p.linkedin,
        github: p.github,
        portfolio: p.portfolio,
        summary: p.summary,
      }
    : getEmptyPersonalInfo();

  return {
    documentId: doc.documentId,
    title: doc.title,
    status: doc.status,
    templateType: doc.templateType,
    themeColor: doc.themeColor,
    isPublic: doc.isPublic,
    isDeleted: doc.isDeleted,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
    fullName: [personalInfo.firstName, personalInfo.lastName]
      .filter(Boolean)
      .join(" ")
      .trim(),
    jobTitle: personalInfo.jobTitle,
    personalInfo,
    experience: expRows.map((r) => ({
      companyName: r.companyName,
      jobTitle: r.jobTitle,
      startDate: r.startDate,
      endDate: r.endDate,
      currentlyWorking: r.currentlyWorking,
      responsibilities: r.responsibilities,
      sortOrder: r.sortOrder,
    })),
    education: eduRows.map((r) => ({
      institution: r.institution,
      degree: r.degree,
      fieldOfStudy: r.fieldOfStudy,
      startDate: r.startDate,
      endDate: r.endDate,
      cgpa: r.cgpa,
      sortOrder: r.sortOrder,
    })),
    skills: skillRows.map((r) => ({
      skillCategory: r.skillCategory,
      skills: r.skills,
      sortOrder: r.sortOrder,
    })),
    projects: projectRows.map((r) => ({
      name: r.name,
      description: r.description,
      techStack: r.techStack,
      githubUrl: r.githubUrl,
      liveUrl: r.liveUrl,
      sortOrder: r.sortOrder,
    })),
    certifications: certRows.map((r) => ({
      name: r.name,
      issuer: r.issuer,
      date: r.date,
      credentialUrl: r.credentialUrl,
      sortOrder: r.sortOrder,
    })),
    achievements: achievementRows.map((r) => ({
      title: r.title,
      description: r.description,
      sortOrder: r.sortOrder,
    })),
    positions: positionRows.map((r) => ({
      role: r.role,
      organization: r.organization,
      startDate: r.startDate,
      endDate: r.endDate,
      description: r.description,
      sortOrder: r.sortOrder,
    })),
    languages: languageRows.map((r) => ({
      language: r.language,
      proficiency: r.proficiency,
      sortOrder: r.sortOrder,
    })),
  };
}

export async function createDocumentRecord(
  userId: string,
  input: {
    title?: string;
    templateType?: TemplateType;
    themeColor?: string;
  } = {}
): Promise<ResumeDocument> {
  const documentId = generateId("doc");
  const now = new Date();

  await db.insert(schema.document).values({
    documentId,
    userId,
    title: input.title ?? "Untitled Resume",
    status: "draft",
    templateType: input.templateType ?? "ats-friendly",
    themeColor: input.themeColor ?? "#2563eb",
    isPublic: false,
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.personalInfo).values({
    docId: documentId,
    ...getEmptyPersonalInfo(),
  });

  const created = await getFullDocumentById(documentId, { userId });
  if (!created) {
    throw new Error("Failed to load newly created document.");
  }
  return created;
}

export async function updateDocumentRecord(
  userId: string,
  documentId: string,
  input: UpdateDocumentInput
): Promise<ResumeDocument | null> {
  const existing = await db
    .select({ documentId: schema.document.documentId })
    .from(schema.document)
    .where(
      and(
        eq(schema.document.documentId, documentId),
        eq(schema.document.userId, userId)
      )
    )
    .limit(1);

  if (existing.length === 0) return null;

  const docUpdates: Partial<typeof schema.document.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (input.title !== undefined) docUpdates.title = input.title;
  if (input.status !== undefined) docUpdates.status = input.status;
  if (input.templateType !== undefined) docUpdates.templateType = input.templateType;
  if (input.themeColor !== undefined) docUpdates.themeColor = input.themeColor;
  if (input.isPublic !== undefined) docUpdates.isPublic = input.isPublic;

  await db
    .update(schema.document)
    .set(docUpdates)
    .where(
      and(
        eq(schema.document.documentId, documentId),
        eq(schema.document.userId, userId)
      )
    );

  if (input.personalInfo !== undefined) {
    const existingInfo = await db
      .select({ id: schema.personalInfo.id })
      .from(schema.personalInfo)
      .where(eq(schema.personalInfo.docId, documentId))
      .limit(1);

    if (existingInfo.length > 0) {
      await db
        .update(schema.personalInfo)
        .set(input.personalInfo)
        .where(eq(schema.personalInfo.docId, documentId));
    } else {
      await db.insert(schema.personalInfo).values({
        docId: documentId,
        ...input.personalInfo,
      });
    }
  }

  if (input.experience !== undefined) {
    await db.delete(schema.experience).where(eq(schema.experience.docId, documentId));
    if (input.experience.length > 0) {
      await db.insert(schema.experience).values(
        input.experience.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.education !== undefined) {
    await db.delete(schema.education).where(eq(schema.education.docId, documentId));
    if (input.education.length > 0) {
      await db.insert(schema.education).values(
        input.education.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.skills !== undefined) {
    await db.delete(schema.skills).where(eq(schema.skills.docId, documentId));
    if (input.skills.length > 0) {
      await db.insert(schema.skills).values(
        input.skills.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.projects !== undefined) {
    await db.delete(schema.projects).where(eq(schema.projects.docId, documentId));
    if (input.projects.length > 0) {
      await db.insert(schema.projects).values(
        input.projects.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.certifications !== undefined) {
    await db
      .delete(schema.certifications)
      .where(eq(schema.certifications.docId, documentId));
    if (input.certifications.length > 0) {
      await db.insert(schema.certifications).values(
        input.certifications.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.achievements !== undefined) {
    await db
      .delete(schema.achievements)
      .where(eq(schema.achievements.docId, documentId));
    if (input.achievements.length > 0) {
      await db.insert(schema.achievements).values(
        input.achievements.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.positions !== undefined) {
    await db.delete(schema.positions).where(eq(schema.positions.docId, documentId));
    if (input.positions.length > 0) {
      await db.insert(schema.positions).values(
        input.positions.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  if (input.languages !== undefined) {
    await db.delete(schema.languages).where(eq(schema.languages.docId, documentId));
    if (input.languages.length > 0) {
      await db.insert(schema.languages).values(
        input.languages.map((item, idx) => ({
          ...item,
          docId: documentId,
          sortOrder: item.sortOrder ?? idx,
        }))
      );
    }
  }

  return getFullDocumentById(documentId, { userId });
}

export async function duplicateDocumentRecord(
  userId: string,
  sourceDocumentId: string
): Promise<ResumeDocument | null> {
  const source = await getFullDocumentById(sourceDocumentId, { userId });
  if (!source) return null;

  const newDocId = generateId("doc");
  const now = new Date();

  await db.insert(schema.document).values({
    documentId: newDocId,
    userId,
    title: `${source.title} (Copy)`.slice(0, 120),
    status: "draft",
    templateType: source.templateType,
    themeColor: source.themeColor,
    isPublic: false,
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.personalInfo).values({
    docId: newDocId,
    ...source.personalInfo,
  });

  if (source.experience.length > 0) {
    await db.insert(schema.experience).values(
      source.experience.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.education.length > 0) {
    await db.insert(schema.education).values(
      source.education.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.skills.length > 0) {
    await db.insert(schema.skills).values(
      source.skills.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.projects.length > 0) {
    await db.insert(schema.projects).values(
      source.projects.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.certifications.length > 0) {
    await db.insert(schema.certifications).values(
      source.certifications.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.achievements.length > 0) {
    await db.insert(schema.achievements).values(
      source.achievements.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.positions.length > 0) {
    await db.insert(schema.positions).values(
      source.positions.map((item) => ({ ...item, docId: newDocId }))
    );
  }
  if (source.languages.length > 0) {
    await db.insert(schema.languages).values(
      source.languages.map((item) => ({ ...item, docId: newDocId }))
    );
  }

  return getFullDocumentById(newDocId, { userId });
}
