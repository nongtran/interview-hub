export const SESSION_COOKIE_NAME = "caliber_session";
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export function parseCookies(header: string | null): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

export function isSecureRequest(request: Request): boolean {
  try {
    const url = new URL(request.url);
    return (
      url.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https"
    );
  } catch {
    return true;
  }
}

export function buildSessionCookie(
  token: string,
  maxAgeSeconds: number,
  secure: boolean
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function buildClearSessionCookie(secure: boolean): string {
  return buildSessionCookie("", 0, secure);
}
