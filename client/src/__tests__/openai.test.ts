import { sendMessageToAI, createAIConversation, addMessageToConversation } from '../lib/openai';
import { apiRequest } from '../lib/queryClient';

// Mock the queryClient
jest.mock('../lib/queryClient', () => ({
  apiRequest: jest.fn()
}));

const mockApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('OpenAI Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('sendMessageToAI', () => {
    test('should send message and return AI response', async () => {
      const mockResponse = {
        json: jest.fn().mockResolvedValue({
          response: 'I hear that you\'re reaching out for support. Your feelings are completely valid.',
          timestamp: '2024-01-01T00:00:00.000Z'
        })
      };

      mockApiRequest.mockResolvedValue(mockResponse as any);

      const result = await sendMessageToAI('I am struggling today', 1);

      expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/ai/message', {
        userId: 1,
        message: 'I am struggling today'
      });

      expect(result).toEqual({
        role: 'ai',
        content: 'I hear that you\'re reaching out for support. Your feelings are completely valid.',
        timestamp: '2024-01-01T00:00:00.000Z'
      });
    });

    test('should return fallback response on API error', async () => {
      mockApiRequest.mockRejectedValue(new Error('Network error'));

      const result = await sendMessageToAI('Hello', 1);

      expect(result).toEqual({
        role: 'ai',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: expect.any(String)
      });
    });

    test('should handle empty message gracefully', async () => {
      const mockResponse = {
        json: jest.fn().mockResolvedValue({
          response: 'I notice you reached out but didn\'t include a message. Sometimes it\'s hard to find the words.',
          timestamp: '2024-01-01T00:00:00.000Z'
        })
      };

      mockApiRequest.mockResolvedValue(mockResponse as any);

      const result = await sendMessageToAI('', 1);

      expect(result.role).toBe('ai');
      expect(result.content).toBeTruthy();
    });
  });

  describe('createAIConversation', () => {
    test('should create new conversation and return ID', async () => {
      const mockResponse = {
        json: jest.fn().mockResolvedValue({
          id: 123
        })
      };

      mockApiRequest.mockResolvedValue(mockResponse as any);

      const initialMessage = {
        role: 'user' as const,
        content: 'Hello',
        timestamp: '2024-01-01T00:00:00.000Z'
      };

      const conversationId = await createAIConversation(1, initialMessage);

      expect(mockApiRequest).toHaveBeenCalledWith('POST', '/api/ai/conversations', {
        userId: 1,
        messages: [initialMessage]
      });

      expect(conversationId).toBe(123);
    });

    test('should throw error on API failure', async () => {
      mockApiRequest.mockRejectedValue(new Error('API Error'));

      const initialMessage = {
        role: 'user' as const,
        content: 'Hello',
        timestamp: '2024-01-01T00:00:00.000Z'
      };

      await expect(createAIConversation(1, initialMessage))
        .rejects.toThrow('Failed to create conversation');
    });
  });

  describe('addMessageToConversation', () => {
    test('should add message to existing conversation', async () => {
      const mockResponse = {
        json: jest.fn().mockResolvedValue({})
      };

      mockApiRequest.mockResolvedValue(mockResponse as any);

      const message = {
        role: 'ai' as const,
        content: 'How are you feeling today?',
        timestamp: '2024-01-01T00:00:00.000Z'
      };

      await addMessageToConversation(123, message);

      expect(mockApiRequest).toHaveBeenCalledWith('PATCH', '/api/ai/conversations/123', {
        message
      });
    });

    test('should throw error on API failure', async () => {
      mockApiRequest.mockRejectedValue(new Error('API Error'));

      const message = {
        role: 'ai' as const,
        content: 'Response',
        timestamp: '2024-01-01T00:00:00.000Z'
      };

      await expect(addMessageToConversation(123, message))
        .rejects.toThrow('Failed to add message');
    });
  });

  describe('Integration scenarios', () => {
    test('should handle complete conversation flow', async () => {
      // Mock creating conversation
      const createResponse = {
        json: jest.fn().mockResolvedValue({ id: 456 })
      };

      // Mock sending message
      const sendResponse = {
        json: jest.fn().mockResolvedValue({
          response: 'Thank you for sharing. How can I support you today?',
          timestamp: '2024-01-01T00:00:00.000Z',
          conversationId: 456
        })
      };

      mockApiRequest
        .mockResolvedValueOnce(createResponse as any)
        .mockResolvedValueOnce(sendResponse as any);

      // Create conversation
      const initialMessage = {
        role: 'user' as const,
        content: 'I need help',
        timestamp: '2024-01-01T00:00:00.000Z'
      };

      const conversationId = await createAIConversation(1, initialMessage);
      expect(conversationId).toBe(456);

      // Send follow-up message
      const aiResponse = await sendMessageToAI('I lost my baby last week', 1);
      expect(aiResponse.role).toBe('ai');
      expect(aiResponse.content).toContain('Thank you for sharing');
    });

    test('should handle network interruption gracefully', async () => {
      mockApiRequest.mockImplementation(() => 
        Promise.reject(new Error('Network timeout'))
      );

      const result = await sendMessageToAI('Are you there?', 1);

      expect(result.role).toBe('ai');
      expect(result.content).toBe("I'm having trouble connecting right now. Please try again in a moment.");
    });
  });
});