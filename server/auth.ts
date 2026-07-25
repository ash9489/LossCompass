import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scrypt = promisify(scryptCb);

const KEY_LENGTH = 64;

/**
 * Hash a plaintext password using scrypt with a per-password random salt.
 * Returns a self-describing string: "<saltHex>:<hashHex>".
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

/**
 * Verify a plaintext password against a stored "<salt>:<hash>" value using a
 * constant-time comparison. Returns false for any malformed stored value.
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;

  const storedHash = Buffer.from(hashHex, "hex");
  const derived = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;

  if (storedHash.length !== derived.length) return false;
  return timingSafeEqual(storedHash, derived);
}

/** True if a stored password value is in the hashed "<salt>:<hash>" format. */
export function isHashed(stored: string): boolean {
  const parts = stored.split(":");
  return parts.length === 2 && /^[0-9a-f]+$/i.test(parts[0]) && /^[0-9a-f]+$/i.test(parts[1]);
}

// ---- Session tokens ----
//
// Stateless HMAC-signed bearer tokens: "<userId>.<expiresAtMs>.<signature>".
// Signed with SESSION_SECRET. If that env var is unset we fall back to a
// random per-process secret, which keeps auth working but invalidates all
// tokens on every server restart — set SESSION_SECRET in production.

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (() => {
    console.warn(
      "[auth] SESSION_SECRET is not set — using a random per-process secret. " +
        "Tokens will be invalidated on every restart. Set SESSION_SECRET in production."
    );
    return randomBytes(32).toString("hex");
  })();

function signPayload(payload: string): string {
  return createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
}

/** Issue a signed session token for a user id. */
export function issueToken(userId: number): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${signPayload(payload)}`;
}

/**
 * Verify a session token. Returns the user id it was issued for, or null if
 * the token is malformed, tampered with, or expired.
 */
export function verifyToken(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [userIdRaw, expiresAtRaw, signature] = parts;
  const payload = `${userIdRaw}.${expiresAtRaw}`;
  const expected = signPayload(payload);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return null;

  const userId = Number(userIdRaw);
  if (!Number.isInteger(userId) || userId <= 0) return null;

  return userId;
}
