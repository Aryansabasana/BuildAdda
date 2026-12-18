import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { User } from "@/models/User";

const profileSchema = z.object({
  name: z.string().min(2).optional(),
  title: z.string().max(120).optional(),
  organization: z.string().max(120).optional(),
  bio: z.string().max(800).optional(),
  skills: z.array(z.string()).optional(),
  githubUrl: z.string().max(250).optional(),
  portfolioUrl: z.string().max(250).optional(),
});

export async function PATCH(req: Request) {
  try {
    const current = await getCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (body && typeof body === "object" && "role" in body) {
      return NextResponse.json(
        { error: "Role modifications are not permitted through profile settings." },
        { status: 403 }
      );
    }

    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(
      current.id,
      {
        ...parsed.data,
        profileCompleted: true,
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await setSessionCookie({
      userId: String(updated._id),
      email: updated.email,
      role: updated.role,
      name: updated.name,
    });

    return NextResponse.json({
      user: {
        id: String(updated._id),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        emailVerified: updated.emailVerified,
        profileCompleted: updated.profileCompleted,
        title: updated.title,
        organization: updated.organization,
        bio: updated.bio,
        skills: updated.skills,
        githubUrl: updated.githubUrl,
        portfolioUrl: updated.portfolioUrl,
      },
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
