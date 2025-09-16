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

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  authenticateUser(username: string, password: string): Promise<User | null>;
  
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

  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (user && user.password === password) {
      return user;
    }
    return null;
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
      timestamp 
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
      this.createCommunityPost(post);
    });
  }
}

export const storage = new MemStorage();
