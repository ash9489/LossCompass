import { 
  users, 
  userProfiles,
  journalEntries,
  communityPosts,
  aiConversations,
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
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private userProfiles: Map<number, UserProfile>;
  private journalEntries: Map<number, JournalEntry>;
  private communityPosts: Map<number, CommunityPost>;
  private aiConversations: Map<number, AIConversation>;
  
  private userId: number;
  private profileId: number;
  private journalEntryId: number;
  private communityPostId: number;
  private aiConversationId: number;

  constructor() {
    this.users = new Map();
    this.userProfiles = new Map();
    this.journalEntries = new Map();
    this.communityPosts = new Map();
    this.aiConversations = new Map();
    
    this.userId = 1;
    this.profileId = 1;
    this.journalEntryId = 1;
    this.communityPostId = 1;
    this.aiConversationId = 1;
    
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
