import { z } from 'zod';
import {
  insertUserSchema,
  insertUserProfileSchema,
  insertJournalEntrySchema,
  insertCommunityPostSchema,
  insertAIConversationSchema,
  type InsertUser,
  type InsertUserProfile,
  type InsertJournalEntry,
  type InsertCommunityPost,
  type InsertAIConversation
} from '../schema';

describe('Schema Validation', () => {
  describe('insertUserSchema', () => {
    test('should validate correct user data', () => {
      const validUser: InsertUser = {
        username: 'testuser',
        password: 'password123',
        relationship: 'mother'
      };

      const result = insertUserSchema.parse(validUser);
      expect(result).toEqual(validUser);
    });

    test('should reject invalid relationship', () => {
      const invalidUser = {
        username: 'testuser',
        password: 'password123',
        relationship: 'invalid'
      };

      expect(() => insertUserSchema.parse(invalidUser)).toThrow();
    });

    test('should reject missing required fields', () => {
      const incompleteUser = {
        username: 'testuser'
        // missing password and relationship
      };

      expect(() => insertUserSchema.parse(incompleteUser)).toThrow();
    });

    test('should reject empty username', () => {
      const invalidUser = {
        username: '',
        password: 'password123',
        relationship: 'mother'
      };

      expect(() => insertUserSchema.parse(invalidUser)).toThrow();
    });
  });

  describe('insertUserProfileSchema', () => {
    test('should validate correct profile data', () => {
      const validProfile: InsertUserProfile = {
        userId: 1,
        tags: ['grief', 'support']
      };

      const result = insertUserProfileSchema.parse(validProfile);
      expect(result).toEqual(validProfile);
    });

    test('should allow empty tags array', () => {
      const profileWithEmptyTags: InsertUserProfile = {
        userId: 1,
        tags: []
      };

      const result = insertUserProfileSchema.parse(profileWithEmptyTags);
      expect(result.tags).toEqual([]);
    });

    test('should allow profile without tags', () => {
      const profileWithoutTags = {
        userId: 1
      };

      const result = insertUserProfileSchema.parse(profileWithoutTags);
      expect(result.userId).toBe(1);
      expect(result.tags).toBeUndefined();
    });
  });

  describe('insertJournalEntrySchema', () => {
    test('should validate correct journal entry', () => {
      const validEntry: InsertJournalEntry = {
        userId: 1,
        title: 'My Journal Entry',
        content: 'Today was a difficult day...',
        mood: 'grieving'
      };

      const result = insertJournalEntrySchema.parse(validEntry);
      expect(result).toEqual(validEntry);
    });

    test('should validate all mood types', () => {
      const moods = ['grieving', 'overwhelmed', 'numb', 'hopeful'];
      
      moods.forEach(mood => {
        const entry = {
          userId: 1,
          title: 'Test Entry',
          content: 'Test content',
          mood
        };

        expect(() => insertJournalEntrySchema.parse(entry)).not.toThrow();
      });
    });

    test('should reject invalid mood', () => {
      const invalidEntry = {
        userId: 1,
        title: 'Test Entry',
        content: 'Test content',
        mood: 'invalid_mood'
      };

      expect(() => insertJournalEntrySchema.parse(invalidEntry)).toThrow();
    });

    test('should require non-empty content', () => {
      const invalidEntry = {
        userId: 1,
        title: 'Test Entry',
        content: '',
        mood: 'grieving'
      };

      expect(() => insertJournalEntrySchema.parse(invalidEntry)).toThrow();
    });
  });

  describe('insertCommunityPostSchema', () => {
    test('should validate correct community post', () => {
      const validPost: InsertCommunityPost = {
        userId: 1,
        content: 'Sharing my experience...',
        tags: ['support', 'healing']
      };

      const result = insertCommunityPostSchema.parse(validPost);
      expect(result).toEqual(validPost);
    });

    test('should allow posts without tags', () => {
      const postWithoutTags = {
        userId: 1,
        content: 'My story...'
      };

      const result = insertCommunityPostSchema.parse(postWithoutTags);
      expect(result.tags).toBeUndefined();
    });

    test('should require substantial content', () => {
      const shortPost = {
        userId: 1,
        content: 'Hi',
        tags: ['support']
      };

      expect(() => insertCommunityPostSchema.parse(shortPost)).toThrow();
    });
  });

  describe('insertAIConversationSchema', () => {
    test('should validate correct AI conversation', () => {
      const validConversation: InsertAIConversation = {
        userId: 1,
        messages: [
          {
            role: 'user',
            content: 'Hello',
            timestamp: new Date().toISOString()
          },
          {
            role: 'ai',
            content: 'How are you feeling today?',
            timestamp: new Date().toISOString()
          }
        ]
      };

      const result = insertAIConversationSchema.parse(validConversation);
      expect(result).toEqual(validConversation);
    });

    test('should allow empty messages array', () => {
      const conversationWithoutMessages = {
        userId: 1,
        messages: []
      };

      const result = insertAIConversationSchema.parse(conversationWithoutMessages);
      expect(result.messages).toEqual([]);
    });

    test('should validate message structure', () => {
      const conversationWithValidMessages = {
        userId: 1,
        messages: [
          {
            role: 'user',
            content: 'Test message',
            timestamp: '2024-01-01T00:00:00.000Z'
          }
        ]
      };

      expect(() => insertAIConversationSchema.parse(conversationWithValidMessages)).not.toThrow();
    });
  });

  describe('Type inference', () => {
    test('should properly infer InsertUser type', () => {
      const user: InsertUser = {
        username: 'test',
        password: 'pass',
        relationship: 'other'
      };

      // TypeScript compilation test - if this compiles, the type is correct
      expect(user.username).toBe('test');
      expect(user.relationship).toBe('other');
    });

    test('should properly infer InsertJournalEntry type', () => {
      const entry: InsertJournalEntry = {
        userId: 1,
        title: 'Test',
        content: 'Content',
        mood: 'hopeful'
      };

      // TypeScript compilation test
      expect(entry.mood).toBe('hopeful');
      expect(typeof entry.userId).toBe('number');
    });
  });
});