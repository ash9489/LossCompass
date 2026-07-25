import * as SecureStore from 'expo-secure-store';
import type { AuthUser } from './api';

const SESSION_KEY = 'loss.session.user';

export interface StoredSession {
  user: AuthUser;
  token: string;
}

/** Persist the authenticated user + session token securely (Keychain on iOS). */
export async function saveSession(user: AuthUser, token: string): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify({ user, token }));
}

/** Load a previously saved session, or null if none / unreadable / pre-token format. */
export async function loadSession(): Promise<StoredSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Older builds stored the bare AuthUser with no token; treat that as
    // logged-out so the user re-authenticates and gets a token.
    if (!parsed || typeof parsed.token !== 'string' || !parsed.user) return null;
    return parsed as StoredSession;
  } catch {
    return null;
  }
}

/** Clear the stored session (logout / account deletion). */
export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
