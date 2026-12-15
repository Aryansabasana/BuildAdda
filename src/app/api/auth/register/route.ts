import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { User } from "@/models/User";
import { Notification } from "@/models/Notification";
import { hashPassword, generateToken, setSessionCookie } from "@/lib/auth";
import { PlatformSetting } from "@/models/PlatformMeta";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["participant", "organizer"]).default("participant"),
  organization: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    await connectDB();

    const settings = await PlatformSetting.findOne({ key: "global" }).lean();
    if (settings && !settings.allowPublicRegistration) {
      return NextResponse.json(
        { error: "Public registration is currently paused by platform administrators." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, password, role, organization } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const verificationToken = generateToken(16);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      emailVerified: false,
      verificationToken,
      profileCompleted: false,
      organization: organization?.trim() || "",
    });

    await Notification.create({
      userId: user._id,
      title: "Welcome to HACKORA",
      message: "Complete your builder profile and verify your email to unlock full event features.",
      type: "system",
      link: "/profile-setup",
    });

    await setSessionCookie({
      userId: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
          profileCompleted: user.profileCompleted,
        },
        verificationToken,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
