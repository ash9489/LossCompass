import { 
  users, 
  userProfiles,
  journalEntries,
  communityPosts,
  aiConversations,
  userSessions,
  userEvents,
  featureAnalytics,
  type User, 
  type InsertUser,
  type UserProfile,
  type InsertUserProfile,
  type JournalEntry,
  type InsertJournalEntry,
  type CommunityPost,
  type InsertCommunityPost,
  type AIConversation,
  type InsertAIConversation,
  type UserSession,
  type InsertUserSession,
  type UserEvent,
  type InsertUserEvent,
  type FeatureAnalytics,
  type InsertFeatureAnalytics,
  type Message
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, asc } from "drizzle-orm";
import { hashPassword, verifyPassword, isHashed } from "./auth";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  authenticateUser(username: string, password: string): Promise<User | null>;
  deleteUser(userId: number): Promise<boolean>;
  
  // User Profile operations
  getUserProfile(userId: number): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserTags(userId: number, tags: string[]): Promise<UserProfile | undefined>;
  
  // Journal entries operations
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getJournalEntriesByUserId(userId: number): Promise<JournalEntry[]>;
  getJournalEntryById(id: number): Promise<JournalEntry | undefined>;
  
  // Community posts operations
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  getCommunityPosts(limit?: number): Promise<CommunityPost[]>;
  getCommunityPostsByTag(tag: string): Promise<CommunityPost[]>;
  likeCommunityPost(id: number): Promise<CommunityPost | undefined>;
  
  // Moderation operations
  getPendingPosts(): Promise<CommunityPost[]>;
  moderatePost(postId: number, action: 'approve' | 'reject', moderatorId: number, moderatorNote?: string): Promise<CommunityPost | undefined>;
  getApprovedPosts(limit?: number): Promise<CommunityPost[]>;
  
  // AI Conversation operations
  createAIConversation(conversation: InsertAIConversation): Promise<AIConversation>;
  getAIConversationsByUserId(userId: number): Promise<AIConversation[]>;
  addMessageToConversation(conversationId: number, message: Message): Promise<AIConversation | undefined>;
  
  // Analytics Operations
  // Session tracking
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  getActiveUserSession(userId: number): Promise<UserSession | undefined>;
  updateSessionHeartbeat(sessionId: string, duration: number, isActive: boolean): Promise<UserSession | undefined>;
  endUserSession(sessionId: string, endTime: Date, duration: number): Promise<UserSession | undefined>;
  
  // Event tracking
  logUserEvent(event: InsertUserEvent): Promise<UserEvent>;
  getUserEvents(userId: number, limit?: number): Promise<UserEvent[]>;
  getEventsByType(eventType: string, limit?: number): Promise<UserEvent[]>;
  
  // Feature analytics
  updateFeatureUsage(userId: number, featureName: string, timeSpent: number): Promise<FeatureAnalytics>;
  getFeatureAnalytics(userId: number): Promise<FeatureAnalytics[]>;
  
  // Analytics queries
  getUserActivityStats(userId: number): Promise<{
    totalSessions: number;
    totalEvents: number;
    chatMessagesSent: number;
    journalEntriesCreated: number;
    communityPostsCreated: number;
    mostUsedFeature: string | null;
  }>;
  getAppUsageStats(): Promise<{
    totalUsers: number;
    activeUsersToday: number;
    totalSessions: number;
    averageSessionDuration: number;
    topFeatures: { featureName: string; usageCount: number }[];
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private userProfiles: Map<number, UserProfile>;
  private journalEntries: Map<number, JournalEntry>;
  private communityPosts: Map<number, CommunityPost>;
  private aiConversations: Map<number, AIConversation>;
  
  // Analytics storage
  private userSessions: Map<number, UserSession>;
  private userEvents: Map<number, UserEvent>;
  private featureAnalytics: Map<number, FeatureAnalytics>;
  
  private userId: number;
  private profileId: number;
  private journalEntryId: number;
  private communityPostId: number;
  private aiConversationId: number;
  
  // Analytics ID counters
  private sessionId: number;
  private eventId: number;
  private featureAnalyticsId: number;

  constructor() {
    this.users = new Map();
    this.userProfiles = new Map();
    this.journalEntries = new Map();
    this.communityPosts = new Map();
    this.aiConversations = new Map();
    
    // Initialize analytics storage
    this.userSessions = new Map();
    this.userEvents = new Map();
    this.featureAnalytics = new Map();
    
    this.userId = 1;
    this.profileId = 1;
    this.journalEntryId = 1;
    this.communityPostId = 1;
    this.aiConversationId = 1;
    
    // Initialize analytics ID counters
    this.sessionId = 1;
    this.eventId = 1;
    this.featureAnalyticsId = 1;
    
    // Seed some community posts for initial display
    this.seedCommunityPosts();
    
    // Seed analytics data for testing
    this.seedAnalyticsData();
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const timestamp = new Date();
    const user: User = { ...insertUser, id, createdAt: timestamp };
    this.users.set(id, user);
    return user;
  }

  // MemStorage is an in-memory test-only fixture (see __tests__); it never ships
  // and holds no real user data. Passwords here stay plaintext by design so the
  // synchronous seed data works. Production auth uses DatabaseStorage below,
  // which hashes via server/auth.ts.
  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (user && user.password === password) {
      return user;
    }
    return null;
  }

  async deleteUser(userId: number): Promise<boolean> {
    return this.users.delete(userId);
  }
  
  // User Profile operations
  async getUserProfile(userId: number): Promise<UserProfile | undefined> {
    return Array.from(this.userProfiles.values()).find(
      (profile) => profile.userId === userId,
    );
  }
  
  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const id = this.profileId++;
    const userProfile: UserProfile = { 
      ...profile, 
      id,
      tags: profile.tags || null
    };
    this.userProfiles.set(id, userProfile);
    return userProfile;
  }
  
  async updateUserTags(userId: number, tags: string[]): Promise<UserProfile | undefined> {
    const profile = await this.getUserProfile(userId);
    if (!profile) return undefined;
    
    const updatedProfile = { ...profile, tags };
    this.userProfiles.set(profile.id, updatedProfile);
    return updatedProfile;
  }
  
  // Journal entries operations
  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const id = this.journalEntryId++;
    const timestamp = new Date();
    const journalEntry: JournalEntry = { 
      ...entry, 
      id, 
      createdAt: timestamp,
      isPrivate: entry.isPrivate ?? true
    };
    this.journalEntries.set(id, journalEntry);
    return journalEntry;
  }
  
  async getJournalEntriesByUserId(userId: number): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }
  
  async getJournalEntryById(id: number): Promise<JournalEntry | undefined> {
    return this.journalEntries.get(id);
  }
  
  // Community posts operations
  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const id = this.communityPostId++;
    const timestamp = new Date();
    const communityPost: CommunityPost = { 
      ...post, 
      id, 
      likes: 0, 
      comments: 0,
      status: 'pending',
      moderatorId: null,
      moderatorNote: null,
      moderatedAt: null,
      createdAt: timestamp,
      tags: post.tags || null
    };
    this.communityPosts.set(id, communityPost);
    return communityPost;
  }
  
  async getCommunityPosts(limit = 10): Promise<CommunityPost[]> {
    return Array.from(this.communityPosts.values())
      .filter(post => post.status === 'approved')
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }
  
  async getCommunityPostsByTag(tag: string): Promise<CommunityPost[]> {
    return Array.from(this.communityPosts.values())
      .filter(post => post.status === 'approved' && post.tags?.includes(tag))
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }
  
  async likeCommunityPost(id: number): Promise<CommunityPost | undefined> {
    const post = this.communityPosts.get(id);
    if (!post || post.status !== 'approved') return undefined;
    
    const updatedPost = { ...post, likes: (post.likes || 0) + 1 };
    this.communityPosts.set(id, updatedPost);
    return updatedPost;
  }

  async getPendingPosts(): Promise<CommunityPost[]> {
    return Array.from(this.communityPosts.values())
      .filter(post => post.status === 'pending')
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  async moderatePost(postId: number, action: 'approve' | 'reject', moderatorId: number, moderatorNote?: string): Promise<CommunityPost | undefined> {
    const post = this.communityPosts.get(postId);
    if (!post || post.status !== 'pending') return undefined;
    
    const updatedPost: CommunityPost = {
      ...post,
      status: action === 'approve' ? 'approved' : 'rejected',
      moderatorId,
      moderatorNote: moderatorNote || null,
      moderatedAt: new Date()
    };
    
    this.communityPosts.set(postId, updatedPost);
    return updatedPost;
  }

  async getApprovedPosts(limit = 10): Promise<CommunityPost[]> {
    return Array.from(this.communityPosts.values())
      .filter(post => post.status === 'approved')
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }
  
  // AI Conversation operations
  async createAIConversation(conversation: InsertAIConversation): Promise<AIConversation> {
    const id = this.aiConversationId++;
    const timestamp = new Date();
    const aiConversation: AIConversation = { ...conversation, id, createdAt: timestamp };
    this.aiConversations.set(id, aiConversation);
    return aiConversation;
  }
  
  async getAIConversationsByUserId(userId: number): Promise<AIConversation[]> {
    return Array.from(this.aiConversations.values())
      .filter(conversation => conversation.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }
  
  async addMessageToConversation(conversationId: number, message: Message): Promise<AIConversation | undefined> {
    const conversation = this.aiConversations.get(conversationId);
    if (!conversation) return undefined;
    
    // Add message to the messages array (ensuring messages is an array)
    const currentMessages = Array.isArray(conversation.messages) ? conversation.messages : [];
    const messages = [...currentMessages, message];
    const updatedConversation = { ...conversation, messages };
    this.aiConversations.set(conversationId, updatedConversation);
    return updatedConversation;
  }
  
  // Analytics Operations Implementation
  
  // Session tracking
  async createUserSession(session: InsertUserSession): Promise<UserSession> {
    const id = this.sessionId++;
    const timestamp = new Date();
    const userSession: UserSession = { 
      ...session, 
      id, 
      startTime: timestamp,
      endTime: null,
      duration: null,
      pageViews: session.pageViews ?? 1,
      isActive: session.isActive ?? true,
      deviceInfo: session.deviceInfo || null
    };
    this.userSessions.set(id, userSession);
    return userSession;
  }
  
  async getActiveUserSession(userId: number): Promise<UserSession | undefined> {
    return Array.from(this.userSessions.values())
      .find(session => session.userId === userId && session.isActive);
  }
  
  async updateSessionHeartbeat(sessionId: string, duration: number, isActive: boolean): Promise<UserSession | undefined> {
    const session = Array.from(this.userSessions.values())
      .find(s => s.sessionId === sessionId);
    if (!session) return undefined;
    
    const updatedSession: UserSession = {
      ...session,
      duration,
      isActive
    };
    this.userSessions.set(session.id, updatedSession);
    return updatedSession;
  }
  
  async endUserSession(sessionId: string, endTime: Date, duration: number): Promise<UserSession | undefined> {
    const session = Array.from(this.userSessions.values())
      .find(s => s.sessionId === sessionId);
    if (!session) return undefined;
    
    const updatedSession: UserSession = {
      ...session,
      endTime,
      duration,
      isActive: false
    };
    this.userSessions.set(session.id, updatedSession);
    return updatedSession;
  }
  
  // Event tracking
  async logUserEvent(event: InsertUserEvent): Promise<UserEvent> {
    const id = this.eventId++;
    const timestamp = new Date();
    const userEvent: UserEvent = { 
      ...event, 
      id, 
      timestamp,
      eventTarget: event.eventTarget ?? null,
      eventData: event.eventData ?? null
    };
    this.userEvents.set(id, userEvent);
    return userEvent;
  }
  
  async getUserEvents(userId: number, limit = 50): Promise<UserEvent[]> {
    return Array.from(this.userEvents.values())
      .filter(event => event.userId === userId)
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }
  
  async getEventsByType(eventType: string, limit = 50): Promise<UserEvent[]> {
    return Array.from(this.userEvents.values())
      .filter(event => event.eventType === eventType)
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }
  
  // Feature analytics
  async updateFeatureUsage(userId: number, featureName: string, timeSpent: number): Promise<FeatureAnalytics> {
    // Find existing analytics entry for this user and feature
    const existingEntry = Array.from(this.featureAnalytics.values())
      .find(analytics => analytics.userId === userId && analytics.featureName === featureName);
    
    if (existingEntry) {
      // Update existing entry
      const updatedAnalytics: FeatureAnalytics = {
        ...existingEntry,
        usageCount: (existingEntry.usageCount || 0) + 1,
        totalTimeSpent: (existingEntry.totalTimeSpent || 0) + timeSpent,
        lastUsed: new Date(),
        updatedAt: new Date()
      };
      this.featureAnalytics.set(existingEntry.id, updatedAnalytics);
      return updatedAnalytics;
    } else {
      // Create new entry
      const id = this.featureAnalyticsId++;
      const timestamp = new Date();
      const analytics: FeatureAnalytics = {
        id,
        userId,
        featureName,
        usageCount: 1,
        totalTimeSpent: timeSpent,
        lastUsed: timestamp,
        firstUsed: timestamp,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      this.featureAnalytics.set(id, analytics);
      return analytics;
    }
  }
  
  async getFeatureAnalytics(userId: number): Promise<FeatureAnalytics[]> {
    return Array.from(this.featureAnalytics.values())
      .filter(analytics => analytics.userId === userId)
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
  }
  
  // Analytics queries
  async getUserActivityStats(userId: number): Promise<{
    totalSessions: number;
    totalEvents: number;
    chatMessagesSent: number;
    journalEntriesCreated: number;
    communityPostsCreated: number;
    mostUsedFeature: string | null;
  }> {
    const userSessions = Array.from(this.userSessions.values())
      .filter(session => session.userId === userId);
    
    const userEvents = Array.from(this.userEvents.values())
      .filter(event => event.userId === userId);
    
    const chatMessages = userEvents.filter(event => event.eventType === 'chat_message_sent');
    const journalEntries = Array.from(this.journalEntries.values())
      .filter(entry => entry.userId === userId);
    const communityPosts = Array.from(this.communityPosts.values())
      .filter(post => post.userId === userId);
    
    const featureAnalytics = Array.from(this.featureAnalytics.values())
      .filter(analytics => analytics.userId === userId);
    
    const mostUsedFeature = featureAnalytics
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))[0]?.featureName || null;
    
    return {
      totalSessions: userSessions.length,
      totalEvents: userEvents.length,
      chatMessagesSent: chatMessages.length,
      journalEntriesCreated: journalEntries.length,
      communityPostsCreated: communityPosts.length,
      mostUsedFeature
    };
  }
  
  async getAppUsageStats(): Promise<{
    totalUsers: number;
    activeUsersToday: number;
    totalSessions: number;
    averageSessionDuration: number;
    topFeatures: { featureName: string; usageCount: number }[];
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const activeUsersToday = Array.from(this.userSessions.values())
      .filter(session => session.startTime && session.startTime >= today)
      .map(session => session.userId)
      .filter((userId, index, array) => array.indexOf(userId) === index).length;
    
    const allSessions = Array.from(this.userSessions.values());
    const completedSessions = allSessions.filter(session => session.duration !== null);
    const averageSessionDuration = completedSessions.length > 0 
      ? completedSessions.reduce((sum, session) => sum + (session.duration || 0), 0) / completedSessions.length
      : 0;
    
    // Aggregate feature usage across all users
    const featureUsageMap = new Map<string, number>();
    Array.from(this.featureAnalytics.values()).forEach(analytics => {
      const currentCount = featureUsageMap.get(analytics.featureName) || 0;
      featureUsageMap.set(analytics.featureName, currentCount + (analytics.usageCount || 0));
    });
    
    const topFeatures = Array.from(featureUsageMap.entries())
      .map(([featureName, usageCount]) => ({ featureName, usageCount }))
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5);
    
    return {
      totalUsers: this.users.size,
      activeUsersToday,
      totalSessions: allSessions.length,
      averageSessionDuration,
      topFeatures
    };
  }
  
  // Seed initial community posts for display
  private seedCommunityPosts() {
    // Create a fake user for anonymous posts
    const anonUser: User = {
      id: this.userId++,
      username: 'anonymous',
      password: 'anonymous',
      relationship: 'other',
      createdAt: new Date()
    };
    this.users.set(anonUser.id, anonUser);
    
    // Seed some community posts
    const posts: InsertCommunityPost[] = [
      {
        userId: anonUser.id,
        content: "Today marks one month since our loss. I lit a candle this morning and sat in silence for a few minutes. It felt like the first peaceful moment I've had since it happened.",
        tags: ["healing", "rituals"]
      },
      {
        userId: anonUser.id,
        content: "Has anyone else struggled with how to respond when people ask if you have children after a loss? I never know what to say and end up feeling worse.",
        tags: ["question", "social"]
      },
      {
        userId: anonUser.id,
        content: "After my third miscarriage, I felt so isolated. No one in my family knew what to say, and I couldn't blame them. Finding this community has been the first time I've felt truly understood...",
        tags: ["miscarriage", "support"]
      },
      {
        userId: anonUser.id,
        content: "It's been two months since our stillbirth. I've started taking small walks every morning, and for the first time since it happened, I noticed the color of the sky today. It was the most vivid blue...",
        tags: ["stillbirth", "healing"]
      }
    ];
    
    posts.forEach(post => {
      const id = this.communityPostId++;
      const communityPost: CommunityPost = {
        ...post,
        id,
        likes: 0,
        comments: 0,
        status: 'approved',
        moderatorId: null,
        moderatorNote: null,
        moderatedAt: null,
        createdAt: new Date(),
        tags: post.tags || null
      };
      this.communityPosts.set(id, communityPost);
    });
  }
  
  // Seed analytics data for testing endpoints
  private seedAnalyticsData() {
    // Create test users for analytics data
    const testUsers: User[] = [
      {
        id: this.userId++,
        username: 'testuser',
        password: 'password123',
        relationship: 'mother',
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) // 60 days ago
      },
      {
        id: this.userId++,
        username: 'testuser1',
        password: 'test123',
        relationship: 'mother',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
      },
      {
        id: this.userId++,
        username: 'testuser2',
        password: 'test123',
        relationship: 'father',
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) // 15 days ago
      },
      {
        id: this.userId++,
        username: 'testuser3',
        password: 'test123',
        relationship: 'other',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
      }
    ];
    
    testUsers.forEach(user => {
      this.users.set(user.id, user);
    });
    
    // Seed user sessions
    const sessions: UserSession[] = [
      {
        id: this.sessionId++,
        userId: testUsers[0].id,
        sessionId: `session-${Date.now()}-1`,
        platform: 'web',
        deviceInfo: { browser: 'Chrome', version: '91.0', userAgent: 'Chrome/91.0.4472.124' },
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        endTime: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        duration: 3600, // 1 hour
        pageViews: 8,
        isActive: false
      },
      {
        id: this.sessionId++,
        userId: testUsers[1].id,
        sessionId: `session-${Date.now()}-2`,
        platform: 'mobile',
        deviceInfo: { device: 'iPhone', os: 'iOS 15.0', userAgent: 'Mobile/Safari' },
        startTime: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        endTime: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        duration: 2700, // 45 minutes
        pageViews: 12,
        isActive: false
      },
      {
        id: this.sessionId++,
        userId: testUsers[2].id,
        sessionId: `session-${Date.now()}-3`,
        platform: 'web',
        deviceInfo: { browser: 'Firefox', version: '89.0', userAgent: 'Firefox/89.0' },
        startTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        endTime: null,
        duration: null,
        pageViews: 3,
        isActive: true
      }
    ];
    
    sessions.forEach(session => {
      this.userSessions.set(session.id, session);
    });
    
    // Seed user events with detailed eventData
    const events: UserEvent[] = [
      {
        id: this.eventId++,
        userId: testUsers[0].id,
        sessionId: sessions[0].sessionId,
        eventType: 'chat_message_sent',
        eventCategory: 'engagement',
        eventTarget: 'ai_therapist',
        eventData: {
          messageLength: 127,
          conversationId: 'conv-123',
          isFirstMessage: false,
          sessionDuration: 1800,
          mood: 'overwhelmed'
        },
        timestamp: new Date(Date.now() - 90 * 60 * 1000) // 90 minutes ago
      },
      {
        id: this.eventId++,
        userId: testUsers[0].id,
        sessionId: sessions[0].sessionId,
        eventType: 'journal_entry_created',
        eventCategory: 'content_creation',
        eventTarget: 'journal_form',
        eventData: {
          title: 'Difficult Day',
          contentLength: 456,
          mood: 'grieving',
          tags: ['healing', 'difficult'],
          isPrivate: true
        },
        timestamp: new Date(Date.now() - 75 * 60 * 1000) // 75 minutes ago
      },
      {
        id: this.eventId++,
        userId: testUsers[1].id,
        sessionId: sessions[1].sessionId,
        eventType: 'community_post_created',
        eventCategory: 'social',
        eventTarget: 'community_form',
        eventData: {
          contentLength: 298,
          tags: ['support', 'miscarriage'],
          isAnonymous: true,
          hasImage: false
        },
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
      },
      {
        id: this.eventId++,
        userId: testUsers[1].id,
        sessionId: sessions[1].sessionId,
        eventType: 'feature_click',
        eventCategory: 'navigation',
        eventTarget: 'breathe_exercise',
        eventData: {
          exerciseType: '4-7-8_breathing',
          completedCycles: 5,
          totalDuration: 240,
          effectiveness: 7
        },
        timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000) // 3.5 hours ago
      },
      {
        id: this.eventId++,
        userId: testUsers[2].id,
        sessionId: sessions[2].sessionId,
        eventType: 'app_open',
        eventCategory: 'engagement',
        eventTarget: 'home_page',
        eventData: {
          referrer: 'direct',
          timeOfDay: 'evening',
          daysSinceLastVisit: 3,
          isReturningUser: true
        },
        timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
      },
      {
        id: this.eventId++,
        userId: testUsers[2].id,
        sessionId: sessions[2].sessionId,
        eventType: 'page_view',
        eventCategory: 'navigation',
        eventTarget: 'resources_page',
        eventData: {
          pageTitle: 'Resources',
          timeSpent: 120,
          scrollDepth: 0.8,
          resourcesViewed: ['healing_guide', 'support_groups']
        },
        timestamp: new Date(Date.now() - 25 * 60 * 1000) // 25 minutes ago
      }
    ];
    
    events.forEach(event => {
      this.userEvents.set(event.id, event);
    });
    
    // Seed feature analytics data
    const featureAnalyticsData: FeatureAnalytics[] = [
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[0].id,
        featureName: 'ai_therapist',
        usageCount: 15,
        totalTimeSpent: 4500, // 1.25 hours
        lastUsed: new Date(Date.now() - 90 * 60 * 1000),
        firstUsed: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 90 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[0].id,
        featureName: 'journal',
        usageCount: 8,
        totalTimeSpent: 2400, // 40 minutes
        lastUsed: new Date(Date.now() - 75 * 60 * 1000),
        firstUsed: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 75 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[0].id,
        featureName: 'community',
        usageCount: 12,
        totalTimeSpent: 1800, // 30 minutes
        lastUsed: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        firstUsed: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[1].id,
        featureName: 'community',
        usageCount: 22,
        totalTimeSpent: 5400, // 1.5 hours
        lastUsed: new Date(Date.now() - 3 * 60 * 60 * 1000),
        firstUsed: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[1].id,
        featureName: 'wellness_tools',
        usageCount: 6,
        totalTimeSpent: 1200, // 20 minutes
        lastUsed: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
        firstUsed: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[1].id,
        featureName: 'ai_therapist',
        usageCount: 4,
        totalTimeSpent: 900, // 15 minutes
        lastUsed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        firstUsed: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[2].id,
        featureName: 'resources',
        usageCount: 7,
        totalTimeSpent: 1800, // 30 minutes
        lastUsed: new Date(Date.now() - 25 * 60 * 1000),
        firstUsed: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 25 * 60 * 1000)
      },
      {
        id: this.featureAnalyticsId++,
        userId: testUsers[2].id,
        featureName: 'ai_therapist',
        usageCount: 2,
        totalTimeSpent: 600, // 10 minutes
        lastUsed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        firstUsed: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ];
    
    featureAnalyticsData.forEach(analytics => {
      this.featureAnalytics.set(analytics.id, analytics);
    });
    
    // Create sample journal entries for the test users
    const journalEntries: JournalEntry[] = [
      {
        id: this.journalEntryId++,
        userId: testUsers[0].id,
        title: 'Difficult Day',
        content: 'Today was particularly challenging. The grief felt overwhelming at times, but I managed to get through it. Writing helps me process these feelings.',
        mood: 'grieving',
        isPrivate: true,
        createdAt: new Date(Date.now() - 75 * 60 * 1000)
      },
      {
        id: this.journalEntryId++,
        userId: testUsers[0].id,
        title: 'Small Progress',
        content: 'I noticed I smiled today when I saw a butterfly in the garden. Small moments like these give me hope.',
        mood: 'hopeful',
        isPrivate: true,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      }
    ];
    
    journalEntries.forEach(entry => {
      this.journalEntries.set(entry.id, entry);
    });
  }
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashed = await hashPassword(insertUser.password);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashed })
      .returning();
    return user;
  }

  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;

    if (isHashed(user.password)) {
      if (await verifyPassword(password, user.password)) return user;
      return null;
    }

    // Legacy plain-text password: compare directly, then transparently
    // upgrade the stored credential to a scrypt hash on successful login.
    if (user.password === password) {
      const upgraded = await hashPassword(password);
      await db.update(users).set({ password: upgraded }).where(eq(users.id, user.id));
      return { ...user, password: upgraded };
    }
    return null;
  }

  // Permanently delete a user and all data referencing them. Dependent rows are
  // removed first to satisfy foreign-key constraints. Supports the in-app
  // account-deletion requirement (App Store Guideline 5.1.1(v)).
  async deleteUser(userId: number): Promise<boolean> {
    // Analytics + content that reference the user
    await db.delete(userEvents).where(eq(userEvents.userId, userId));
    await db.delete(userSessions).where(eq(userSessions.userId, userId));
    await db.delete(featureAnalytics).where(eq(featureAnalytics.userId, userId));
    await db.delete(aiConversations).where(eq(aiConversations.userId, userId));
    await db.delete(journalEntries).where(eq(journalEntries.userId, userId));
    await db.delete(communityPosts).where(eq(communityPosts.userId, userId));
    await db.delete(userProfiles).where(eq(userProfiles.userId, userId));

    // This user may have moderated others' posts; clear that reference so the
    // users-row delete below doesn't violate the moderatorId foreign key.
    await db
      .update(communityPosts)
      .set({ moderatorId: null })
      .where(eq(communityPosts.moderatorId, userId));

    const deleted = await db.delete(users).where(eq(users.id, userId)).returning();
    return deleted.length > 0;
  }

  // User Profile operations
  async getUserProfile(userId: number): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [created] = await db.insert(userProfiles).values(profile).returning();
    return created;
  }

  async updateUserTags(userId: number, tags: string[]): Promise<UserProfile | undefined> {
    const [updated] = await db
      .update(userProfiles)
      .set({ tags })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Journal entries operations
  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [created] = await db.insert(journalEntries).values(entry).returning();
    return created;
  }

  async getJournalEntriesByUserId(userId: number): Promise<JournalEntry[]> {
    return db.select().from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt));
  }

  async getJournalEntryById(id: number): Promise<JournalEntry | undefined> {
    const [entry] = await db.select().from(journalEntries).where(eq(journalEntries.id, id));
    return entry;
  }

  // Community posts operations
  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const [created] = await db.insert(communityPosts).values(post).returning();
    return created;
  }

  async getCommunityPosts(limit = 10): Promise<CommunityPost[]> {
    return db.select().from(communityPosts)
      .where(eq(communityPosts.status, 'approved'))
      .orderBy(desc(communityPosts.createdAt))
      .limit(limit);
  }

  async getCommunityPostsByTag(tag: string): Promise<CommunityPost[]> {
    return db.select().from(communityPosts)
      .where(and(
        eq(communityPosts.status, 'approved'),
        sql`${communityPosts.tags} @> ARRAY[${tag}]::text[]`
      ))
      .orderBy(desc(communityPosts.createdAt));
  }

  async likeCommunityPost(id: number): Promise<CommunityPost | undefined> {
    const [updated] = await db
      .update(communityPosts)
      .set({ likes: sql`${communityPosts.likes} + 1` })
      .where(and(eq(communityPosts.id, id), eq(communityPosts.status, 'approved')))
      .returning();
    return updated;
  }

  async getPendingPosts(): Promise<CommunityPost[]> {
    return db.select().from(communityPosts)
      .where(eq(communityPosts.status, 'pending'))
      .orderBy(asc(communityPosts.createdAt));
  }

  async moderatePost(postId: number, action: 'approve' | 'reject', moderatorId: number, moderatorNote?: string): Promise<CommunityPost | undefined> {
    const [updated] = await db
      .update(communityPosts)
      .set({
        status: action === 'approve' ? 'approved' : 'rejected',
        moderatorId,
        moderatorNote: moderatorNote || null,
        moderatedAt: new Date()
      })
      .where(and(eq(communityPosts.id, postId), eq(communityPosts.status, 'pending')))
      .returning();
    return updated;
  }

  async getApprovedPosts(limit = 10): Promise<CommunityPost[]> {
    return db.select().from(communityPosts)
      .where(eq(communityPosts.status, 'approved'))
      .orderBy(desc(communityPosts.createdAt))
      .limit(limit);
  }

  // AI Conversation operations
  async createAIConversation(conversation: InsertAIConversation): Promise<AIConversation> {
    const [created] = await db.insert(aiConversations).values(conversation).returning();
    return created;
  }

  async getAIConversationsByUserId(userId: number): Promise<AIConversation[]> {
    return db.select().from(aiConversations)
      .where(eq(aiConversations.userId, userId))
      .orderBy(desc(aiConversations.createdAt));
  }

  async addMessageToConversation(conversationId: number, message: Message): Promise<AIConversation | undefined> {
    const [existing] = await db.select().from(aiConversations).where(eq(aiConversations.id, conversationId));
    if (!existing) return undefined;
    const currentMessages = Array.isArray(existing.messages) ? existing.messages : [];
    const [updated] = await db
      .update(aiConversations)
      .set({ messages: [...currentMessages, message] })
      .where(eq(aiConversations.id, conversationId))
      .returning();
    return updated;
  }

  // Analytics Operations
  async createUserSession(session: InsertUserSession): Promise<UserSession> {
    const [created] = await db.insert(userSessions).values(session).returning();
    return created;
  }

  async getActiveUserSession(userId: number): Promise<UserSession | undefined> {
    const [session] = await db.select().from(userSessions)
      .where(and(eq(userSessions.userId, userId), eq(userSessions.isActive, true)));
    return session;
  }

  async updateSessionHeartbeat(sessionId: string, duration: number, isActive: boolean): Promise<UserSession | undefined> {
    const [updated] = await db
      .update(userSessions)
      .set({ duration, isActive })
      .where(eq(userSessions.sessionId, sessionId))
      .returning();
    return updated;
  }

  async endUserSession(sessionId: string, endTime: Date, duration: number): Promise<UserSession | undefined> {
    const [updated] = await db
      .update(userSessions)
      .set({ endTime, duration, isActive: false })
      .where(eq(userSessions.sessionId, sessionId))
      .returning();
    return updated;
  }

  async logUserEvent(event: InsertUserEvent): Promise<UserEvent> {
    const [created] = await db.insert(userEvents).values(event).returning();
    return created;
  }

  async getUserEvents(userId: number, limit = 50): Promise<UserEvent[]> {
    return db.select().from(userEvents)
      .where(eq(userEvents.userId, userId))
      .orderBy(desc(userEvents.timestamp))
      .limit(limit);
  }

  async getEventsByType(eventType: string, limit = 50): Promise<UserEvent[]> {
    return db.select().from(userEvents)
      .where(eq(userEvents.eventType, eventType))
      .orderBy(desc(userEvents.timestamp))
      .limit(limit);
  }

  async updateFeatureUsage(userId: number, featureName: string, timeSpent: number): Promise<FeatureAnalytics> {
    const [existing] = await db.select().from(featureAnalytics)
      .where(and(eq(featureAnalytics.userId, userId), eq(featureAnalytics.featureName, featureName)));

    if (existing) {
      const [updated] = await db
        .update(featureAnalytics)
        .set({
          usageCount: sql`${featureAnalytics.usageCount} + 1`,
          totalTimeSpent: sql`${featureAnalytics.totalTimeSpent} + ${timeSpent}`,
          lastUsed: new Date(),
          updatedAt: new Date()
        })
        .where(eq(featureAnalytics.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(featureAnalytics).values({
        userId,
        featureName,
        usageCount: 1,
        totalTimeSpent: timeSpent,
        lastUsed: new Date(),
        firstUsed: new Date()
      }).returning();
      return created;
    }
  }

  async getFeatureAnalytics(userId: number): Promise<FeatureAnalytics[]> {
    return db.select().from(featureAnalytics)
      .where(eq(featureAnalytics.userId, userId))
      .orderBy(desc(featureAnalytics.usageCount));
  }

  async getUserActivityStats(userId: number): Promise<{
    totalSessions: number;
    totalEvents: number;
    chatMessagesSent: number;
    journalEntriesCreated: number;
    communityPostsCreated: number;
    mostUsedFeature: string | null;
  }> {
    const [sessionCount] = await db.select({ count: sql<number>`count(*)` }).from(userSessions).where(eq(userSessions.userId, userId));
    const [eventCount] = await db.select({ count: sql<number>`count(*)` }).from(userEvents).where(eq(userEvents.userId, userId));
    const [chatCount] = await db.select({ count: sql<number>`count(*)` }).from(userEvents).where(and(eq(userEvents.userId, userId), eq(userEvents.eventType, 'chat_message_sent')));
    const [journalCount] = await db.select({ count: sql<number>`count(*)` }).from(journalEntries).where(eq(journalEntries.userId, userId));
    const [postCount] = await db.select({ count: sql<number>`count(*)` }).from(communityPosts).where(eq(communityPosts.userId, userId));
    const [topFeature] = await db.select().from(featureAnalytics).where(eq(featureAnalytics.userId, userId)).orderBy(desc(featureAnalytics.usageCount)).limit(1);

    return {
      totalSessions: Number(sessionCount?.count ?? 0),
      totalEvents: Number(eventCount?.count ?? 0),
      chatMessagesSent: Number(chatCount?.count ?? 0),
      journalEntriesCreated: Number(journalCount?.count ?? 0),
      communityPostsCreated: Number(postCount?.count ?? 0),
      mostUsedFeature: topFeature?.featureName ?? null
    };
  }

  async getAppUsageStats(): Promise<{
    totalUsers: number;
    activeUsersToday: number;
    totalSessions: number;
    averageSessionDuration: number;
    topFeatures: { featureName: string; usageCount: number }[];
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [sessionCount] = await db.select({ count: sql<number>`count(*)` }).from(userSessions);
    const [activeToday] = await db.select({ count: sql<number>`count(distinct ${userSessions.userId})` }).from(userSessions).where(sql`${userSessions.startTime} >= ${today}`);
    const [avgDuration] = await db.select({ avg: sql<number>`avg(${userSessions.duration})` }).from(userSessions).where(sql`${userSessions.duration} is not null`);

    const topFeatures = await db
      .select({
        featureName: featureAnalytics.featureName,
        usageCount: sql<number>`sum(${featureAnalytics.usageCount})`
      })
      .from(featureAnalytics)
      .groupBy(featureAnalytics.featureName)
      .orderBy(desc(sql`sum(${featureAnalytics.usageCount})`))
      .limit(5);

    return {
      totalUsers: Number(userCount?.count ?? 0),
      activeUsersToday: Number(activeToday?.count ?? 0),
      totalSessions: Number(sessionCount?.count ?? 0),
      averageSessionDuration: Number(avgDuration?.avg ?? 0),
      topFeatures: topFeatures.map(f => ({ featureName: f.featureName, usageCount: Number(f.usageCount) }))
    };
  }
}

export const storage = new DatabaseStorage();
