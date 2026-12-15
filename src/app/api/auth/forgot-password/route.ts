import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { generateToken, hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();

    // Step 2: Reset password with token
    if (body.token && body.newPassword) {
      if (String(body.newPassword).length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }

      const user = await User.findOne({
        resetPasswordToken: String(body.token).trim(),
        resetPasswordExpires: { $gt: new Date() },
      });

      if (!user) {
        return NextResponse.json(
          { error: "Reset token is invalid or has expired." },
          { status: 400 }
        );
      }

      user.passwordHash = await hashPassword(String(body.newPassword));
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      return NextResponse.json({ ok: true, message: "Password updated successfully." });
    }

    // Step 1: Request reset token
    const email = String(body.email || "").toLowerCase().trim();
    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Return generic success to prevent enumeration, without resetToken
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a reset token has been generated.",
      });
    }

    const resetToken = generateToken(16);
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    return NextResponse.json({
      ok: true,
      message: "Password reset token generated.",
      devResetToken: resetToken,
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Could not process request." }, { status: 500 });
  }
}
