import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "./db";
import { User, type UserRole } from "@/models/User";

const COOKIE_NAME = "buildadda_session";
const secretKey = new TextEncoder().encode(
  process.env.AUTH_SECRET || "buildadda-dev-secret-change-in-production-9f8e7d6c5b4a3210"
);

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  profileCompleted: boolean;
  bio: string;
  organization: string;
  title: string;
  skills: string[];
  githubUrl: string;
  portfolioUrl: string;
  avatarUrl: string;
  authProvider: "local" | "google" | "hybrid";
  status: "active" | "suspended";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (!payload.userId || !payload.role || !payload.email) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      role: payload.role as UserRole,
      name: String(payload.name || ""),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getSession();
  if (!session) return null;

  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user || user.status === "suspended") return null;

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified,
    profileCompleted: user.profileCompleted,
    bio: user.bio || "",
    organization: user.organization || "",
    title: user.title || "",
    skills: user.skills || [],
    githubUrl: user.githubUrl || "",
    portfolioUrl: user.portfolioUrl || "",
    avatarUrl: user.avatarUrl || "",
    authProvider: user.authProvider || "local",
    status: user.status,
  };
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "judge":
      return "/judge";
    case "organizer":
      return "/organizer";
    default:
      return "/dashboard";
  }
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
