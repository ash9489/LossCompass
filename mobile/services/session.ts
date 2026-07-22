import * as SecureStore from 'expo-secure-store';
import type { AuthUser } from './api';

const SESSION_KEY = 'loss.session.user';

/** Persist the authenticated user securely on-device (Keychain on iOS). */
export async function saveSession(user: AuthUser): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(user));
}

/** Load a previously saved session, or null if none / unreadable. */
export async function loadSession(): Promise<AuthUser | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/** Clear the stored session (logout / account deletion). */
export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
