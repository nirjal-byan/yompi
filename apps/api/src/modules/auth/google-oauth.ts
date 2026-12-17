const AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const SCOPES = "openid email profile";

export interface GoogleCredentials {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GoogleProfile {
  email: string;
  name: string;
}

interface TokenResponse {
  access_token?: string;
}

interface UserInfoResponse {
  email?: string;
  email_verified?: boolean;
  name?: string;
}

export function buildAuthorizeUrl({ clientId, redirectUri }: GoogleCredentials, state: string) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES,
    state,
    prompt: "select_account",
  });

  return `${AUTHORIZE_URL}?${params}`;
}

export async function fetchGoogleProfile(
  { clientId, clientSecret, redirectUri }: GoogleCredentials,
  code: string,
): Promise<GoogleProfile | null> {
  const tokenResponse = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenResponse.ok) return null;

  const { access_token } = (await tokenResponse.json()) as TokenResponse;
  if (!access_token) return null;

  const infoResponse = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!infoResponse.ok) return null;

  const info = (await infoResponse.json()) as UserInfoResponse;
  if (!info.email || info.email_verified !== true) return null;

  return { email: info.email.toLowerCase(), name: info.name?.trim() || info.email.split("@")[0] };
}
