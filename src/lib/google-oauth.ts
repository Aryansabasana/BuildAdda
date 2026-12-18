export const GOOGLE_STATE_COOKIE = "buildadda_google_oauth_state";

/**
 * Resolve the canonical application base URL for OAuth callbacks and redirects.
 */
export function getAppBaseUrl(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    return configured;
  }
  return new URL(req.url).origin;
}

/**
 * Build the Google OAuth callback URL registered in Google Cloud Console.
 */
export function getGoogleCallbackUrl(req: Request): string {
  return `${getAppBaseUrl(req)}/api/auth/google/callback`;
}
