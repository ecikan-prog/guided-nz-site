/**
 * Partner authentication — email/password with JWT session cookie.
 * Mirrors the admin auth pattern but for partner portal access.
 */
import bcrypt from "bcryptjs";
import * as jose from "jose";
import { ENV } from "./_core/env";

// ─── Cookie / JWT settings ──────────────────────────────────────────────────
export const PARTNER_COOKIE_NAME = "partner_session";
const PARTNER_SESSION_HOURS = 12;
const PARTNER_SESSION_DURATION_MS = PARTNER_SESSION_HOURS * 60 * 60 * 1000;

export interface PartnerPayload {
  sub: string; // partner id as string
  email: string;
  role: "partner";
}

function getSecret(): Uint8Array {
  return new TextEncoder().encode(ENV.cookieSecret + "_partner");
}

/** Hash a plaintext password for storage. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/** Verify a plaintext password against a bcrypt hash. */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Create a signed JWT for a partner session. */
export async function createPartnerToken(
  partnerId: number,
  email: string
): Promise<string> {
  const secret = getSecret();
  return new jose.SignJWT({ email, role: "partner" } satisfies Omit<PartnerPayload, "sub">)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(partnerId.toString())
    .setIssuedAt()
    .setExpirationTime(`${PARTNER_SESSION_HOURS}h`)
    .sign(secret);
}

/** Verify a partner JWT. Returns the payload or null if invalid/expired. */
export async function verifyPartnerToken(
  token: string
): Promise<PartnerPayload | null> {
  try {
    const { payload } = await jose.jwtVerify(token, getSecret());
    if (payload.role !== "partner" || !payload.sub) return null;
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      role: "partner",
    };
  } catch {
    return null;
  }
}

/**
 * Cookie options for the partner session cookie.
 */
export function getPartnerCookieOptions(req: {
  protocol?: string;
  headers: Record<string, string | string[] | undefined>;
}) {
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "http";
  const isSecure =
    proto === "https" || (Array.isArray(proto) ? proto[0] === "https" : false);
  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax" as const,
    secure: isSecure,
    maxAge: PARTNER_SESSION_DURATION_MS,
  };
}
