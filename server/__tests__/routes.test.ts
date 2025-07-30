import request from 'supertest';
import express from 'express';
import { registerRoutes } from '../routes';

// Mock OpenAI
jest.mock('openai', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{
            message: {
              content: "I hear that you're reaching out for support right now. Your feelings are completely valid."
            }
          }]
        })
      }
    }
  }))
}));

// Mock Reddit service
jest.mock('../services/redditService', () => ({
  getStories: jest.fn().mockResolvedValue([]),
  getCommunityPosts: jest.fn().mockResolvedValue([])
}));

describe('API Routes', () => {
  let app: any;

  beforeAll(async () => {
    const expressApp = express();
    expressApp.use(express.json());
    expressApp.use(express.urlencoded({ extended: false }));
    app = await registerRoutes(expressApp);
  });

  describe('User routes', () => {
    test('POST /api/users should create a new user', async () => {
      const userData = {
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      };

      const response = await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        username: 'testuser',
        relationship: 'mother'
      });
      expect(response.body.password).toBeUndefined(); // Password should not be returned
    });

    test('POST /api/users should reject invalid data', async () => {
      const invalidUserData = {
        username: '',
        password: 'short',
        relationship: 'invalid'
      };

      await request(app)
        .post('/api/users')
        .send(invalidUserData)
        .expect(400);
    });

    test('GET /api/users/:id should return user by ID', async () => {
      // First create a user
      const userData = {
        username: 'getuser',
        password: 'password123',
        relationship: 'father'
      };

      const createResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = createResponse.body.id;

      // Then retrieve the user
      const response = await request(app)
        .get(`/api/users/${userId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: userId,
        username: 'getuser',
        relationship: 'father'
      });
    });

    test('GET /api/users/:id should return 404 for non-existent user', async () => {
      await request(app)
        .get('/api/users/99999')
        .expect(404);
    });
  });

  describe('User Profile routes', () => {
    test('POST /api/users/:id/profile should create user profile', async () => {
      // Create user first
      const userData = {
        username: 'profileuser',
        password: 'password123',
        relationship: 'mother'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Create profile
      const profileData = {
        tags: ['grief', 'support'],
        hasConsented: true
      };

      const response = await request(app)
        .post(`/api/users/${userId}/profile`)
        .send(profileData)
        .expect(201);

      expect(response.body).toMatchObject({
        userId,
        tags: ['grief', 'support'],
        hasConsented: true
      });
    });

    test('GET /api/users/:id/profile should return user profile', async () => {
      // Create user
      const userData = {
        username: 'getprofileuser',
        password: 'password123',
        relationship: 'other'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Create profile
      const profileData = {
        tags: ['healing'],
        hasConsented: true
      };

      await request(app)
        .post(`/api/users/${userId}/profile`)
        .send(profileData);

      // Get profile
      const response = await request(app)
        .get(`/api/users/${userId}/profile`)
        .expect(200);

      expect(response.body).toMatchObject({
        userId,
        tags: ['healing'],
        hasConsented: true
      });
    });
  });

  describe('Journal routes', () => {
    test('POST /api/journal should create journal entry', async () => {
      // Create user first
      const userData = {
        username: 'journaluser',
        password: 'password123',
        relationship: 'mother'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Create journal entry
      const entryData = {
        userId,
        title: 'My First Entry',
        content: 'Today was a difficult day, but I am learning to cope...',
        mood: 'grieving'
      };

      const response = await request(app)
        .post('/api/journal')
        .send(entryData)
        .expect(201);

      expect(response.body).toMatchObject({
        userId,
        title: 'My First Entry',
        content: 'Today was a difficult day, but I am learning to cope...',
        mood: 'grieving',
        isPrivate: true
      });
    });

    test('GET /api/users/:id/journal should return user journal entries', async () => {
      // Create user
      const userData = {
        username: 'getjournaluser',
        password: 'password123',
        relationship: 'father'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Create journal entries
      const entry1 = {
        userId,
        title: 'Entry 1',
        content: 'First entry content with sufficient length for validation',
        mood: 'grieving'
      };

      const entry2 = {
        userId,
        title: 'Entry 2',
        content: 'Second entry content with sufficient length for validation',
        mood: 'hopeful'
      };

      await request(app).post('/api/journal').send(entry1);
      await request(app).post('/api/journal').send(entry2);

      // Get journal entries
      const response = await request(app)
        .get(`/api/users/${userId}/journal`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].title).toBe('Entry 2'); // Should be sorted by newest first
      expect(response.body[1].title).toBe('Entry 1');
    });
  });

  describe('Community routes', () => {
    test('POST /api/community should create community post', async () => {
      // Create user
      const userData = {
        username: 'communityuser',
        password: 'password123',
        relationship: 'mother'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Create community post
      const postData = {
        userId,
        content: 'Sharing my story with the community. It has been a long journey but I am finding strength in connecting with others who understand.',
        tags: ['support', 'healing']
      };

      const response = await request(app)
        .post('/api/community')
        .send(postData)
        .expect(201);

      expect(response.body).toMatchObject({
        userId,
        content: postData.content,
        tags: ['support', 'healing'],
        status: 'pending'
      });
    });

    test('GET /api/community should return community posts', async () => {
      const response = await request(app)
        .get('/api/community')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('AI conversation routes', () => {
    test('POST /api/ai/message should handle AI conversation', async () => {
      // Create user
      const userData = {
        username: 'aiuser',
        password: 'password123',
        relationship: 'mother'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Send message to AI
      const messageData = {
        userId,
        message: 'I am struggling with grief today'
      };

      const response = await request(app)
        .post('/api/ai/message')
        .send(messageData)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.any(String),
        timestamp: expect.any(String)
      });
      expect(response.body.response.length).toBeGreaterThan(0);
    });

    test('POST /api/ai/message should reject empty message', async () => {
      const messageData = {
        userId: 1,
        message: ''
      };

      await request(app)
        .post('/api/ai/message')
        .send(messageData)
        .expect(400);
    });

    test('GET /api/users/:userId/ai/conversations should return user conversations', async () => {
      // Create user
      const userData = {
        username: 'conversationuser',
        password: 'password123',
        relationship: 'other'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const userId = userResponse.body.id;

      // Send a message to create conversation
      await request(app)
        .post('/api/ai/message')
        .send({
          userId,
          message: 'Hello, I need support'
        });

      // Get conversations
      const response = await request(app)
        .get(`/api/users/${userId}/ai/conversations`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Moderation routes', () => {
    test('GET /api/moderation/pending should return pending posts', async () => {
      const response = await request(app)
        .get('/api/moderation/pending')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('POST /api/moderation/:id/moderate should approve post', async () => {
      // Create user and post first
      const userData = {
        username: 'moderateuser',
        password: 'password123',
        relationship: 'mother'
      };

      const userResponse = await request(app)
        .post('/api/users')
        .send(userData);

      const postData = {
        userId: userResponse.body.id,
        content: 'This is a post that needs moderation. It contains appropriate content for our community.',
        tags: ['support']
      };

      const postResponse = await request(app)
        .post('/api/community')
        .send(postData);

      const postId = postResponse.body.id;

      // Moderate the post
      const moderationData = {
        action: 'approve',
        moderatorNote: 'Appropriate content'
      };

      const response = await request(app)
        .post(`/api/moderation/${postId}/moderate`)
        .send(moderationData)
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'approved',
        moderatorNote: 'Appropriate content'
      });
    });
  });

  describe('Reddit integration routes', () => {
    test('GET /api/reddit/stories should return reddit stories', async () => {
      const response = await request(app)
        .get('/api/reddit/stories')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('GET /api/reddit/community should return reddit community posts', async () => {
      const response = await request(app)
        .get('/api/reddit/community')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});