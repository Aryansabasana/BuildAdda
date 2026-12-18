import { LoginClient } from "@/components/auth/LoginClient";

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google OAuth credentials are not configured yet in .env.local.",
  google_denied: "Google sign-in was cancelled or denied.",
  google_state_invalid: "OAuth session expired or invalid. Please try again.",
  google_token_failed: "Failed to exchange Google authorization code.",
  google_profile_failed: "Unable to read your Google account profile.",
  account_suspended: "This account has been suspended by platform administrators.",
  registration_paused: "Public registration is currently paused by platform administrators.",
  google_auth_failed: "Google authentication failed. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const errorKey = params.error || "";
  const initialError = GOOGLE_ERROR_MESSAGES[errorKey] || "";

  return <LoginClient initialError={initialError} />;
}
