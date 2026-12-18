import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getRoleHomePath, setSessionCookie } from "@/lib/auth";
import {
  GOOGLE_STATE_COOKIE,
  getAppBaseUrl,
  getGoogleCallbackUrl,
} from "@/lib/google-oauth";
import { Notification } from "@/models/Notification";
import { PlatformSetting } from "@/models/PlatformMeta";
import { User } from "@/models/User";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleUserInfo {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

function redirectWithError(baseUrl: string, code: string) {
  const res = NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(code)}`);
  res.cookies.delete(GOOGLE_STATE_COOKIE);
  return res;
}

/**
 * Exchange Google OAuth code, persist/link the user in MongoDB, and issue a session cookie.
 */
export async function GET(req: Request) {
  const baseUrl = getAppBaseUrl(req);
  const url = new URL(req.url);
  const oauthError = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (oauthError) {
    return redirectWithError(baseUrl, "google_denied");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return redirectWithError(baseUrl, "google_not_configured");
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(GOOGLE_STATE_COOKIE)?.value;
  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectWithError(baseUrl, "google_state_invalid");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getGoogleCallbackUrl(req),
        grant_type: "authorization_code",
      }),
    });

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenData.access_token) {
      return redirectWithError(baseUrl, "google_token_failed");
    }

    const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = (await profileRes.json()) as GoogleUserInfo;
    if (!profileRes.ok || !profile.email || !profile.sub) {
      return redirectWithError(baseUrl, "google_profile_failed");
    }

    await connectDB();

    const normalizedEmail = profile.email.toLowerCase().trim();
    let user = await User.findOne({
      $or: [{ googleId: profile.sub }, { email: normalizedEmail }],
    });

    if (user) {
      if (user.status === "suspended") {
        return redirectWithError(baseUrl, "account_suspended");
      }

      user.googleId = profile.sub;
      user.authProvider = user.passwordHash ? "hybrid" : "google";
      if (profile.email_verified) {
        user.emailVerified = true;
      }
      if (profile.picture && !user.avatarUrl) {
        user.avatarUrl = profile.picture;
      }
      if (!user.name && profile.name) {
        user.name = profile.name.trim();
      }
      user.lastLoginAt = new Date();
      await user.save();
    } else {
      const settings = await PlatformSetting.findOne({ key: "global" }).lean();
      if (settings && !settings.allowPublicRegistration) {
        return redirectWithError(baseUrl, "registration_paused");
      }

      const displayName =
        profile.name?.trim() || normalizedEmail.split("@")[0] || "Builder";

      user = await User.create({
        name: displayName,
        email: normalizedEmail,
        googleId: profile.sub,
        authProvider: "google",
        avatarUrl: profile.picture || "",
        role: "participant",
        emailVerified: Boolean(profile.email_verified),
        profileCompleted: false,
        lastLoginAt: new Date(),
      });

      await Notification.create({
        userId: user._id,
        title: "Welcome to BuildAdda",
        message: "Signed in with Google. Complete your builder profile to unlock all arena features.",
        type: "system",
        link: "/profile-setup",
      });
    }

    await setSessionCookie({
      userId: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const destination = user.profileCompleted
      ? `${baseUrl}${getRoleHomePath(user.role)}`
      : `${baseUrl}/profile-setup`;

    const res = NextResponse.redirect(destination);
    res.cookies.delete(GOOGLE_STATE_COOKIE);
    return res;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return redirectWithError(baseUrl, "google_auth_failed");
  }
}
