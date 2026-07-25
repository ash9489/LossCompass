import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "./auth";

/** Request with the authenticated user id attached by requireAuth. */
export interface AuthedRequest extends Request {
  userId: number;
}

/**
 * Require a valid "Authorization: Bearer <token>" header. On success the
 * authenticated user id is attached as req.userId; the client-supplied ids in
 * params/body must be checked against it (see requireSelf) — never trusted.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;

  const userId = token ? verifyToken(token) : null;
  if (userId === null) {
    return res.status(401).json({ message: "Authentication required" });
  }

  (req as AuthedRequest).userId = userId;
  next();
}

/**
 * For routes with a :userId path param: require auth AND that the token's
 * user matches the requested user, so nobody can read or modify another
 * user's data by editing the URL.
 */
export function requireSelf(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    const requested = parseInt(req.params.userId);
    if (!Number.isInteger(requested) || requested !== (req as AuthedRequest).userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  });
}

/**
 * Admin-only routes (moderation, aggregate analytics). Gated by an
 * X-Admin-Token header matching the ADMIN_TOKEN env var. If ADMIN_TOKEN is
 * not configured, these routes are disabled entirely (403) — safe default.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const configured = process.env.ADMIN_TOKEN;
  const supplied = req.headers["x-admin-token"];

  if (!configured || typeof supplied !== "string" || supplied !== configured) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}
