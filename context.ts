import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "./adminAuth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

/**
 * Synthesise a minimal User-shaped object for the admin portal session.
 * The admin portal uses a custom username/password JWT (admin_session cookie)
 * that is independent from Manus OAuth. When that cookie is present and valid
 * we inject a synthetic admin user so that `adminProcedure` (which checks
 * ctx.user.role === 'admin') works correctly for admin portal requests.
 */
const ADMIN_PORTAL_SYNTHETIC_USER: User = {
  id: 0,
  openId: "admin-portal",
  name: "Admin",
  email: null,
  loginMethod: "admin-password",
  role: "admin",
  createdAt: new Date(0),
  updatedAt: new Date(0),
  lastSignedIn: new Date(0),
};

/**
 * Parse a cookie value from the raw Cookie header string.
 * The server does NOT use cookie-parser middleware, so req.cookies is always
 * undefined. We must parse the raw header ourselves — the same approach used
 * by adminAuth.checkSession in routers.ts.
 */
function parseCookieFromHeader(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // 1. Try Manus OAuth session first (sdk already parses raw cookie header internally)
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch {
    user = null;
  }

  // 2. If no OAuth user, check for admin portal session cookie.
  //    IMPORTANT: req.cookies is undefined because cookie-parser is not installed.
  //    We must parse the raw Cookie header string directly.
  if (!user) {
    try {
      const rawCookieHeader = opts.req.headers.cookie as string | undefined;
      const adminToken = parseCookieFromHeader(rawCookieHeader, ADMIN_COOKIE_NAME);
      if (adminToken) {
        const payload = await verifyAdminToken(adminToken);
        if (payload) {
          user = ADMIN_PORTAL_SYNTHETIC_USER;
        }
      }
    } catch {
      // Invalid admin token — leave user as null
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
