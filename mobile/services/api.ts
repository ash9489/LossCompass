import Constants from 'expo-constants';

// Types are defined locally (not imported from shared/schema) so the mobile
// bundle never pulls in server-only deps like drizzle-orm.
export type Mood = 'grieving' | 'overwhelmed' | 'numb' | 'hopeful';
export type Relationship = 'mother' | 'father' | 'other';

/**
 * Resolve the backend base URL from Expo config (app.config.js -> extra.apiUrl,
 * driven by the EXPO_PUBLIC_API_URL env var). Normalized to always end in "/api"
 * so callers can use bare paths like "/auth/login".
 */
function resolveBaseUrl(): string {
  const configured =
    (Constants.expoConfig?.extra as any)?.apiUrl ||
    (Constants.manifest as any)?.extra?.apiUrl ||
    'http://localhost:5000/api';

  const trimmed = String(configured).replace(/\/+$/, '');
  return /\/api$/.test(trimmed) ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = resolveBaseUrl();

/** Thrown for any non-2xx response, carrying the server's message when present. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Session token sent as a Bearer header on every request. Set on
// login/signup/session-restore and cleared on logout (see AppContext).
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch (networkError: any) {
    throw new ApiError(
      networkError?.message || 'Network request failed. Check your connection.',
      0
    );
  }

  const text = await response.text();
  const data = text ? safeJsonParse(text) : null;

  if (!response.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// ---- Types ----

export interface AuthUser {
  id: number;
  username: string;
  relationship: Relationship;
}

/** Login/signup response: the user plus their session token. */
export interface AuthResponse extends AuthUser {
  token: string;
}

export interface JournalEntryDTO {
  id: number;
  userId: number;
  title: string;
  content: string;
  mood: Mood;
  isPrivate: boolean;
  createdAt: string;
}

export interface CommunityPostDTO {
  id: number;
  userId: number;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: string;
}

export interface AiMessageResponse {
  response: string;
  timestamp: string;
  conversationId?: number;
}

// ---- Auth ----

export function signup(input: {
  username: string;
  password: string;
  relationship: Relationship;
}): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function login(input: {
  username: string;
  password: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ---- Journal ----

export function getJournalEntries(userId: number): Promise<JournalEntryDTO[]> {
  return request<JournalEntryDTO[]>(`/users/${userId}/journal`);
}

export function createJournalEntry(input: {
  userId: number;
  title: string;
  content: string;
  mood: Mood;
  isPrivate?: boolean;
}): Promise<JournalEntryDTO> {
  return request<JournalEntryDTO>('/journal', {
    method: 'POST',
    body: JSON.stringify({ isPrivate: true, ...input }),
  });
}

// ---- AI Therapist ----

export function sendAiMessage(input: {
  userId: number;
  message: string;
}): Promise<AiMessageResponse> {
  return request<AiMessageResponse>('/ai/message', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ---- Community ----

export function getCommunityPosts(limit?: number): Promise<CommunityPostDTO[]> {
  const query = limit ? `?limit=${limit}` : '';
  return request<CommunityPostDTO[]>(`/community${query}`);
}

export function createCommunityPost(input: {
  userId: number;
  content: string;
  tags: string[];
}): Promise<CommunityPostDTO> {
  return request<CommunityPostDTO>('/community', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function likeCommunityPost(postId: number): Promise<CommunityPostDTO> {
  return request<CommunityPostDTO>(`/community/${postId}/like`, {
    method: 'POST',
  });
}

// ---- Account ----

export function deleteAccount(userId: number, password: string): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(`/users/${userId}`, {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  });
}
