import { MemStorage } from '../storage';
import { InsertUser, InsertUserProfile, InsertJournalEntry, InsertCommunityPost, InsertAIConversation } from '../../shared/schema';

describe('MemStorage', () => {
  let storage: MemStorage;

  beforeEach(() => {
    storage = new MemStorage();
  });

  describe('User operations', () => {
    test('should create a user with valid data', async () => {
      const userData: InsertUser = {
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      };

      const user = await storage.createUser(userData);

      expect(user).toMatchObject({
        id: 1,
        username: 'testuser',
        relationship: 'mother'
      });
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    test('should retrieve user by id', async () => {
      const userData: InsertUser = {
        username: 'testuser',
        password: 'password123',
        relationship: 'father'
      };

      const createdUser = await storage.createUser(userData);
      const retrievedUser = await storage.getUser(createdUser.id);

      expect(retrievedUser).toEqual(createdUser);
    });

    test('should retrieve user by username', async () => {
      const userData: InsertUser = {
        username: 'uniqueuser',
        password: 'password123',
        relationship: 'other'
      };

      const createdUser = await storage.createUser(userData);
      const retrievedUser = await storage.getUserByUsername('uniqueuser');

      expect(retrievedUser).toEqual(createdUser);
    });

    test('should return undefined for non-existent user', async () => {
      const user = await storage.getUser(999);
      expect(user).toBeUndefined();
    });
  });

  describe('User Profile operations', () => {
    test('should create user profile', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const profileData: InsertUserProfile = {
        userId: user.id,
        tags: ['grief', 'support']
      };

      const profile = await storage.createUserProfile(profileData);

      expect(profile).toMatchObject({
        userId: user.id,
        tags: ['grief', 'support']
      });
    });

    test('should retrieve user profile by userId', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const profileData: InsertUserProfile = {
        userId: user.id,
        tags: ['healing']
      };

      const createdProfile = await storage.createUserProfile(profileData);
      const retrievedProfile = await storage.getUserProfile(user.id);

      expect(retrievedProfile).toEqual(createdProfile);
    });
  });

  describe('Journal Entry operations', () => {
    test('should create journal entry', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const entryData: InsertJournalEntry = {
        userId: user.id,
        title: 'My first entry',
        content: 'Today was difficult...',
        mood: 'grieving'
      };

      const entry = await storage.createJournalEntry(entryData);

      expect(entry).toMatchObject({
        userId: user.id,
        title: 'My first entry',
        content: 'Today was difficult...',
        mood: 'grieving',
        isPrivate: true
      });
      expect(entry.createdAt).toBeInstanceOf(Date);
    });

    test('should retrieve journal entries by userId', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      await storage.createJournalEntry({
        userId: user.id,
        title: 'Entry 1',
        content: 'Content 1',
        mood: 'grieving'
      });

      await storage.createJournalEntry({
        userId: user.id,
        title: 'Entry 2',
        content: 'Content 2',
        mood: 'hopeful'
      });

      const entries = await storage.getJournalEntriesByUserId(user.id);

      expect(entries).toHaveLength(2);
      expect(entries[0].title).toBe('Entry 2'); // Should be sorted by newest first
      expect(entries[1].title).toBe('Entry 1');
    });
  });

  describe('Community Post operations', () => {
    test('should create community post in pending status', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const postData: InsertCommunityPost = {
        userId: user.id,
        content: 'Sharing my story...',
        tags: ['support', 'healing']
      };

      const post = await storage.createCommunityPost(postData);

      expect(post).toMatchObject({
        userId: user.id,
        content: 'Sharing my story...',
        tags: ['support', 'healing'],
        status: 'pending',
        likes: 0,
        comments: 0
      });
    });

    test('should get pending posts for moderation', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      await storage.createCommunityPost({
        userId: user.id,
        content: 'Pending post',
        tags: ['support']
      });

      const pendingPosts = await storage.getPendingPosts();

      expect(pendingPosts).toHaveLength(1);
      expect(pendingPosts[0].status).toBe('pending');
    });

    test('should moderate post successfully', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const post = await storage.createCommunityPost({
        userId: user.id,
        content: 'Test post',
        tags: ['support']
      });

      const moderatedPost = await storage.moderatePost(post.id, 'approve', 1, 'Approved for sharing');

      expect(moderatedPost).toMatchObject({
        status: 'approved',
        moderatorId: 1,
        moderatorNote: 'Approved for sharing'
      });
      expect(moderatedPost!.moderatedAt).toBeInstanceOf(Date);
    });

    test('should like community post', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const post = await storage.createCommunityPost({
        userId: user.id,
        content: 'Test post',
        tags: ['support']
      });

      // Approve the post first
      await storage.moderatePost(post.id, 'approve', 1);

      const likedPost = await storage.likeCommunityPost(post.id);

      expect(likedPost!.likes).toBe(1);
    });
  });

  describe('AI Conversation operations', () => {
    test('should create AI conversation', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const conversationData: InsertAIConversation = {
        userId: user.id,
        messages: [
          { role: 'user', content: 'Hello', timestamp: new Date().toISOString() }
        ]
      };

      const conversation = await storage.createAIConversation(conversationData);

      expect(conversation).toMatchObject({
        userId: user.id,
        messages: [
          { role: 'user', content: 'Hello', timestamp: expect.any(String) }
        ]
      });
      expect(conversation.createdAt).toBeInstanceOf(Date);
    });

    test('should add message to conversation', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      const conversation = await storage.createAIConversation({
        userId: user.id,
        messages: []
      });

      const newMessage = {
        role: 'ai' as const,
        content: 'How are you feeling today?',
        timestamp: new Date().toISOString()
      };

      const updatedConversation = await storage.addMessageToConversation(conversation.id, newMessage);

      expect(updatedConversation!.messages).toHaveLength(1);
      expect(updatedConversation!.messages[0]).toEqual(newMessage);
    });

    test('should retrieve conversations by userId', async () => {
      const user = await storage.createUser({
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      });

      await storage.createAIConversation({
        userId: user.id,
        messages: [{ role: 'user', content: 'First conversation', timestamp: new Date().toISOString() }]
      });

      await storage.createAIConversation({
        userId: user.id,
        messages: [{ role: 'user', content: 'Second conversation', timestamp: new Date().toISOString() }]
      });

      const conversations = await storage.getAIConversationsByUserId(user.id);

      expect(conversations).toHaveLength(2);
      // Should be sorted by newest first
    });
  });
});