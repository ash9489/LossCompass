import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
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
