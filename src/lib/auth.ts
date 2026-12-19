import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "anl_admin_session";

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "anl-otomotiv-heavy-duty-session-secret-2026-v1"
  );
}

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "Anl2026!",
  };
}

export function verifyCredentials(username: string, password: string): boolean {
  const creds = getAdminCredentials();
  const uBuf = Buffer.from(username);
  const cuBuf = Buffer.from(creds.username);
  const pBuf = Buffer.from(password);
  const cpBuf = Buffer.from(creds.password);
  const uMatch = uBuf.length === cuBuf.length && crypto.timingSafeEqual(uBuf, cuBuf);
  const pMatch = pBuf.length === cpBuf.length && crypto.timingSafeEqual(pBuf, cpBuf);
  return uMatch && pMatch;
}

export function createSessionToken(username: string): string {
  const payload = JSON.stringify({
    u: username,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as {
      u?: string;
      exp?: number;
    };
    return Boolean(parsed.u && parsed.exp && parsed.exp > Date.now());
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
