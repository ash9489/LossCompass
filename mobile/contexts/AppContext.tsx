import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  API_BASE_URL,
  ApiError,
  login as apiLogin,
  signup as apiSignup,
  getJournalEntries,
  createJournalEntry as apiCreateJournalEntry,
  sendAiMessage,
  getCommunityPosts,
  createCommunityPost as apiCreateCommunityPost,
  likeCommunityPost as apiLikeCommunityPost,
  deleteAccount as apiDeleteAccount,
  setAuthToken,
  type AuthUser,
} from '../services/api';
import { saveSession, loadSession, clearSession } from '../services/session';

// Types
type Relationship = 'mother' | 'father' | 'other';
type Mood = 'grieving' | 'overwhelmed' | 'numb' | 'hopeful';

interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
}

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  bgColor: string;
  route: string;
}

interface Resource {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'article' | 'guide' | 'support';
  action: string;
  actionLabel: string;
}

interface JournalEntry {
  id: number;
  userId: number;
  title: string;
  content: string;
  mood: Mood;
  isPrivate: boolean;
  createdAt: Date;
}

interface CommunityPost {
  id: number;
  userId: number;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: Date;
}

// Define the shape of the context
interface AppContextType {
  // Auth / user state
  isAuthenticated: boolean;
  authLoading: boolean;
  userId: number | null;
  username: string | null;
  authError: string | null;
  activeTab: string;

  // Onboarding state
  isOnboarding: boolean;
  selectedRelationship: Relationship | null;
  selectedTags: string[];

  // Content
  tools: Tool[];
  journalEntries: JournalEntry[];
  communityPosts: CommunityPost[];
  resources: Resource[];

  // AI Chat
  messages: Message[];
  isSendingMessage: boolean;

  // Journal
  selectedMood: Mood | null;

  // Auth functions
  login: (username: string, password: string) => Promise<boolean>;
  signup: (username: string, password: string, relationship: Relationship) => Promise<boolean>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<boolean>;

  // Functions
  setActiveTab: (tab: string) => void;
  startOnboarding: () => void;
  finishOnboarding: () => void;
  setSelectedRelationship: (relationship: Relationship) => void;
  toggleTag: (tag: string) => void;
  sendMessage: (message: string) => Promise<void>;
  selectMood: (mood: Mood) => void;
  createJournalEntry: (title: string, content: string) => Promise<void>;
  createCommunityPost: (content: string, tags: string[]) => Promise<void>;
  likeCommunityPost: (postId: number) => Promise<void>;
  filterCommunityPostsByTag: (tag: string | null) => Promise<void>;
}

const WELCOME_MESSAGE: Message = {
  role: 'ai',
  content:
    "Hello, I'm here to listen and support you. This is a safe space. Would you like to talk about what you're experiencing?",
  timestamp: new Date().toISOString(),
};

// Create context with default values
const AppContext = createContext<AppContextType>({
  isAuthenticated: false,
  authLoading: true,
  userId: null,
  username: null,
  authError: null,
  activeTab: 'home',

  isOnboarding: true,
  selectedRelationship: null,
  selectedTags: [],

  tools: [],
  journalEntries: [],
  communityPosts: [],
  resources: [],

  messages: [],
  isSendingMessage: false,

  selectedMood: null,

  login: async () => false,
  signup: async () => false,
  logout: async () => {},
  deleteAccount: async () => false,

  setActiveTab: () => {},
  startOnboarding: () => {},
  finishOnboarding: () => {},
  setSelectedRelationship: () => {},
  toggleTag: () => {},
  sendMessage: async () => {},
  selectMood: () => {},
  createJournalEntry: async () => {},
  createCommunityPost: async () => {},
  likeCommunityPost: async () => {},
  filterCommunityPostsByTag: async () => {},
});

// Provider component
export const AppProvider = ({ children }: { children: ReactNode }) => {
  // Auth / user state
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('home');

  const isAuthenticated = authUser !== null;
  const userId = authUser?.id ?? null;
  const username = authUser?.username ?? null;

  // Onboarding state
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [selectedRelationship, setSelectedRelationship] = useState<Relationship | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // AI Chat
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Journal
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  // Community
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);

  // Restore any saved session on startup
  useEffect(() => {
    (async () => {
      try {
        const saved = await loadSession();
        if (saved) {
          setAuthToken(saved.token);
          setAuthUser(saved.user);
        }
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  // Load per-user + shared content whenever the authenticated user changes
  useEffect(() => {
    if (!authUser) {
      // Clear user-specific state on logout
      setJournalEntries([]);
      setMessages([WELCOME_MESSAGE]);
      return;
    }
    loadJournalEntries(authUser.id);
    fetchCommunityPosts();
  }, [authUser]);

  // Initialize tools
  const tools: Tool[] = [
    {
      id: '1',
      name: 'Journal',
      description: 'Express your feelings privately',
      icon: 'pencil',
      bgColor: 'rgba(169, 232, 212, 0.3)',
      route: 'Journal',
    },
    {
      id: '2',
      name: 'Breathe',
      description: 'Guided breathing exercise',
      icon: 'wind',
      bgColor: 'rgba(229, 190, 198, 0.3)',
      route: 'Breathe',
    },
    {
      id: '3',
      name: 'Read',
      description: 'Articles on healing',
      icon: 'book',
      bgColor: 'rgba(169, 158, 209, 0.3)',
      route: 'Resources',
    },
  ];

  // Initialize resources
  const resources: Resource[] = [
    {
      id: '1',
      title: 'Find a Grief Counselor',
      description: 'Connect with therapists specializing in pregnancy loss and grief.',
      icon: 'medkit',
      type: 'support',
      action: 'https://www.psychologytoday.com/us/therapists/grief',
      actionLabel: 'Search Providers',
    },
    {
      id: '2',
      title: 'Understanding Grief After Pregnancy Loss',
      description: 'A comprehensive guide to the emotional journey',
      icon: 'book',
      type: 'article',
      action: '#',
      actionLabel: 'Read more',
    },
    {
      id: '3',
      title: 'Physical Recovery After Miscarriage',
      description: 'What to expect and how to take care of yourself',
      icon: 'heart',
      type: 'guide',
      action: '#',
      actionLabel: 'Read more',
    },
    {
      id: '4',
      title: 'Local Support Groups',
      description: 'Find in-person and virtual support groups in your area.',
      icon: 'people',
      type: 'support',
      action: 'https://www.postpartum.net/get-help/loss-grief-in-pregnancy-postpartum/',
      actionLabel: 'Find Groups',
    },
  ];

  // ---- Data loading ----

  const loadJournalEntries = async (uid: number) => {
    try {
      const entries = await getJournalEntries(uid);
      setJournalEntries(
        entries.map((e) => ({
          id: e.id,
          userId: e.userId,
          title: e.title,
          content: e.content,
          mood: e.mood,
          isPrivate: e.isPrivate,
          createdAt: new Date(e.createdAt),
        }))
      );
    } catch (error) {
      console.error('Error loading journal entries:', error);
    }
  };

  const fetchCommunityPosts = async () => {
    try {
      const posts = await getCommunityPosts(20);
      setCommunityPosts(
        posts.map((p) => ({
          id: p.id,
          userId: p.userId,
          content: p.content,
          tags: p.tags || [],
          likes: p.likes,
          comments: p.comments,
          createdAt: new Date(p.createdAt),
        }))
      );
    } catch (error) {
      console.error('Error fetching community posts:', error);
      setCommunityPosts([]);
    }
  };

  // ---- Auth ----

  const login = async (uname: string, password: string): Promise<boolean> => {
    setAuthError(null);
    try {
      const { token, ...user } = await apiLogin({ username: uname.trim(), password });
      setAuthToken(token);
      await saveSession(user, token);
      setAuthUser(user);
      return true;
    } catch (error) {
      setAuthError(error instanceof ApiError ? error.message : 'Unable to log in. Please try again.');
      return false;
    }
  };

  const signup = async (
    uname: string,
    password: string,
    relationship: Relationship
  ): Promise<boolean> => {
    setAuthError(null);
    try {
      const { token, ...user } = await apiSignup({ username: uname.trim(), password, relationship });
      setAuthToken(token);
      await saveSession(user, token);
      // New users go through onboarding (incl. the consent step) before the app.
      setSelectedRelationship(relationship);
      setIsOnboarding(true);
      setAuthUser(user);
      return true;
    } catch (error) {
      setAuthError(error instanceof ApiError ? error.message : 'Unable to sign up. Please try again.');
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    await clearSession();
    setAuthToken(null);
    setAuthUser(null);
    setActiveTab('home');
  };

  const deleteAccount = async (password: string): Promise<boolean> => {
    if (!authUser) return false;
    try {
      await apiDeleteAccount(authUser.id, password);
      await clearSession();
      setAuthToken(null);
      setAuthUser(null);
      return true;
    } catch (error) {
      setAuthError(
        error instanceof ApiError ? error.message : 'Unable to delete account. Please try again.'
      );
      return false;
    }
  };

  // ---- Onboarding ----

  const startOnboarding = () => setIsOnboarding(true);

  const finishOnboarding = async () => {
    setIsOnboarding(false);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // ---- AI message ----

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;
    if (!userId) {
      console.warn('sendMessage called without an authenticated user');
      return;
    }

    const userMessage: Message = {
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsSendingMessage(true);

    try {
      const data = await sendAiMessage({ userId, message: messageText });
      const aiResponse: Message = {
        role: 'ai',
        content: data.response || "I'm here to listen and support you.",
        timestamp: data.timestamp || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const fallbackResponse: Message = {
        role: 'ai',
        content:
          "I'm having trouble connecting right now, but I'm still here with you. Please try again in a moment. If you need immediate support, tap Resources for crisis help.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackResponse]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // ---- Journal ----

  const selectMood = (mood: Mood) => setSelectedMood(mood);

  const createJournalEntry = async (title: string, content: string) => {
    if (!selectedMood) {
      alert('Please select a mood before saving your entry');
      return;
    }
    if (!userId) {
      alert('Please log in to save journal entries');
      return;
    }

    try {
      const created = await apiCreateJournalEntry({
        userId,
        title,
        content,
        mood: selectedMood,
        isPrivate: true,
      });
      const entry: JournalEntry = {
        id: created.id,
        userId: created.userId,
        title: created.title,
        content: created.content,
        mood: created.mood,
        isPrivate: created.isPrivate,
        createdAt: new Date(created.createdAt),
      };
      setJournalEntries((prev) => [entry, ...prev]);
      setSelectedMood(null);
    } catch (error) {
      console.error('Error creating journal entry:', error);
      alert('Failed to save entry. Please try again.');
    }
  };

  // ---- Community ----

  const createCommunityPost = async (content: string, tags: string[]) => {
    if (!userId) {
      alert('Please log in to share with the community');
      return;
    }
    try {
      await apiCreateCommunityPost({ userId, content, tags });
      // Posts enter a moderation queue (status: pending) before appearing publicly.
      alert('Thank you for sharing. Your post will appear after a brief review.');
    } catch (error) {
      console.error('Error creating community post:', error);
      alert('Failed to share post. Please try again.');
    }
  };

  const likeCommunityPost = async (postId: number) => {
    // Optimistic update
    setCommunityPosts((prev) =>
      prev.map((post) => (post.id === postId ? { ...post, likes: post.likes + 1 } : post))
    );
    try {
      await apiLikeCommunityPost(postId);
    } catch (error) {
      console.error('Error liking post:', error);
      // Roll back on failure
      setCommunityPosts((prev) =>
        prev.map((post) => (post.id === postId ? { ...post, likes: post.likes - 1 } : post))
      );
    }
  };

  const filterCommunityPostsByTag = async (tag: string | null) => {
    try {
      if (tag) {
        const response = await fetch(`${API_BASE_URL}/community?tag=${encodeURIComponent(tag)}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        setCommunityPosts(
          data.map((p: any) => ({
            id: p.id,
            userId: p.userId,
            content: p.content,
            tags: p.tags || [],
            likes: p.likes,
            comments: p.comments,
            createdAt: new Date(p.createdAt),
          }))
        );
      } else {
        fetchCommunityPosts();
      }
    } catch (error) {
      console.error('Error filtering posts:', error);
    }
  };

  // Context value
  const contextValue: AppContextType = {
    isAuthenticated,
    authLoading,
    userId,
    username,
    authError,
    activeTab,

    isOnboarding,
    selectedRelationship,
    selectedTags,

    tools,
    journalEntries,
    communityPosts,
    resources,

    messages,
    isSendingMessage,

    selectedMood,

    login,
    signup,
    logout,
    deleteAccount,

    setActiveTab,
    startOnboarding,
    finishOnboarding,
    setSelectedRelationship,
    toggleTag,
    sendMessage,
    selectMood,
    createJournalEntry,
    createCommunityPost,
    likeCommunityPost,
    filterCommunityPostsByTag,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

// Custom hook for using the context
export const useApp = () => useContext(AppContext);
