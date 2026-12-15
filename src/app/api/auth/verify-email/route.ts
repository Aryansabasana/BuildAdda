import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser, generateToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const token = typeof body.token === "string" ? body.token.trim() : "";

    if (body.resend) {
      const current = await getCurrentUser();
      if (!current) {
        return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
      }
      const newToken = generateToken(16);
      await User.findByIdAndUpdate(current.id, { verificationToken: newToken });
      return NextResponse.json({ ok: true, verificationToken: newToken });
    }

    if (!token) {
      return NextResponse.json({ error: "Verification token is required." }, { status: 400 });
    }

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return NextResponse.json({ error: "Invalid or expired verification token." }, { status: 400 });
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    return NextResponse.json({ ok: true, emailVerified: true });
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
