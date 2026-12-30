import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  getSessionUser,
  hashPassword,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateId } from "@/lib/utils";

const registerSchema = z.object({
  action: z.literal("register"),
  name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

const loginSchema = z.object({
  action: z.literal("login"),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  password: z.string().min(1, "Password is required.").max(128),
});

const logoutSchema = z.object({
  action: z.literal("logout"),
});

const authActionSchema = z.discriminatedUnion("action", [
  registerSchema,
  loginSchema,
  logoutSchema,
]);

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const rows = await db
    .select({
      userId: schema.users.userId,
      name: schema.users.name,
      email: schema.users.email,
      picture: schema.users.picture,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.userId, session.userId))
    .limit(1);

  const user = rows[0] ?? null;
  if (!user) {
    const res = NextResponse.json({ user: null }, { status: 200 });
    res.cookies.set(SESSION_COOKIE_NAME, "", {
      ...getSessionCookieOptions(),
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({ user }, { status: 200 });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = authActionSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid request.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const data = parsed.data;

  if (data.action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, "", {
      ...getSessionCookieOptions(),
      maxAge: 0,
    });
    return res;
  }

  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(
    `auth:${data.action}:${ip}`,
    data.action === "login" ? 15 : 10,
    60 * 1000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const normalizedEmail = data.email.toLowerCase();

  if (data.action === "register") {
    const existing = await db
      .select({ userId: schema.users.userId })
      .from(schema.users)
      .where(eq(schema.users.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const userId = generateId("usr");
    const passwordHash = hashPassword(data.password);
    const now = new Date();

    await db.insert(schema.users).values({
      userId,
      name: data.name,
      email: normalizedEmail,
      passwordHash,
      picture: "",
      createdAt: now,
      updatedAt: now,
    });

    const token = await signSessionToken({
      userId,
      email: normalizedEmail,
      name: data.name,
    });

    const res = NextResponse.json(
      {
        user: {
          userId,
          name: data.name,
          email: normalizedEmail,
          picture: "",
        },
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  }

  // Login flow: generic error prevents email enumeration
  const rows = await db
    .select({
      userId: schema.users.userId,
      name: schema.users.name,
      email: schema.users.email,
      picture: schema.users.picture,
      passwordHash: schema.users.passwordHash,
    })
    .from(schema.users)
    .where(eq(schema.users.email, normalizedEmail))
    .limit(1);

  const user = rows[0];
  if (!user || !verifyPassword(data.password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const token = await signSessionToken({
    userId: user.userId,
    email: user.email,
    name: user.name,
  });

  const res = NextResponse.json({
    user: {
      userId: user.userId,
      name: user.name,
      email: user.email,
      picture: user.picture,
    },
  });
  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  return res;
}
