import { getTTCStories, getMiscarriageStories, getCommunityData } from '../../services/redditService';

// Mock fetch for Reddit API calls
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe('Reddit Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTTCStories', () => {
    test('should fetch and transform Reddit stories successfully', async () => {
      const mockRedditResponse = {
        data: {
          children: [
            {
              data: {
                id: 'test1',
                title: 'My Story',
                selftext: 'This is my pregnancy loss story...',
                author: 'testuser',
                created_utc: Date.now() / 1000,
                ups: 5,
                num_comments: 2,
                url: 'https://reddit.com/r/miscarriage/test1'
              }
            }
          ]
        }
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockRedditResponse)
      } as any);

      const stories = await getStories(5);

      expect(stories).toHaveLength(1);
      expect(stories[0]).toMatchObject({
        id: expect.any(String),
        author: 'Anonymous',
        content: expect.stringContaining('This is my pregnancy loss story'),
        likes: 5,
        comments: 2,
        redditUrl: 'https://reddit.com/r/miscarriage/test1'
      });
    });

    test('should handle Reddit API failure gracefully', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const stories = await getTTCStories(5);

      expect(stories).toEqual([]);
    });

    test('should filter out inappropriate content', async () => {
      const mockRedditResponse = {
        data: {
          children: [
            {
              data: {
                id: 'test1',
                title: 'Short',
                selftext: 'Too short',
                author: 'testuser',
                created_utc: Date.now() / 1000,
                ups: 1,
                num_comments: 0
              }
            },
            {
              data: {
                id: 'test2',
                title: 'Good Story',
                selftext: 'This is a meaningful story about my experience with pregnancy loss. It has been difficult but I am finding ways to cope and heal.',
                author: 'testuser2',
                created_utc: Date.now() / 1000,
                ups: 10,
                num_comments: 5
              }
            }
          ]
        }
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockRedditResponse)
      } as any);

      const stories = await getTTCStories(10);

      expect(stories).toHaveLength(1);
      expect(stories[0].content).toContain('meaningful story');
    });
  });

  describe('getCommunityData', () => {
    test('should fetch community posts from multiple subreddits', async () => {
      const mockRedditResponse = {
        data: {
          children: [
            {
              data: {
                id: 'community1',
                title: 'Support Request',
                selftext: 'Looking for support during this difficult time. Has anyone experienced something similar?',
                author: 'supportseeker',
                created_utc: Date.now() / 1000,
                ups: 8,
                num_comments: 3
              }
            }
          ]
        }
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockRedditResponse)
      } as any);

      const posts = await getCommunityPosts(5);

      expect(posts).toHaveLength(1);
      expect(posts[0]).toMatchObject({
        userId: 1,
        content: expect.stringContaining('Looking for support'),
        status: 'approved',
        likes: 8,
        comments: 3
      });
    });

    test('should handle empty Reddit response', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ data: { children: [] } })
      } as any);

      const posts = await getCommunityPosts(5);

      expect(posts).toEqual([]);
    });

    test('should limit results to requested count', async () => {
      const mockChildren = Array.from({ length: 10 }, (_, i) => ({
        data: {
          id: `post${i}`,
          title: `Post ${i}`,
          selftext: `This is post number ${i} with sufficient content for validation`,
          author: `user${i}`,
          created_utc: Date.now() / 1000,
          ups: i + 1,
          num_comments: i
        }
      }));

      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          data: { children: mockChildren }
        })
      } as any);

      const posts = await getCommunityPosts(3);

      expect(posts).toHaveLength(3);
    });
  });
});