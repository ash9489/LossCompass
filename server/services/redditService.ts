import fetch from 'node-fetch';
import { formatDistanceToNow } from 'date-fns';
import { Story, CommunityPost } from '@shared/schema';

// Reddit API endpoints
const REDDIT_API_BASE = 'https://www.reddit.com';

/**
 * Fetch posts from a subreddit
 * @param subreddit The subreddit to fetch from (e.g., 'miscarriage', 'pregnant')
 * @param limit Number of posts to fetch
 * @param timeRange Time range (hour, day, week, month, year, all)
 */
export async function fetchSubredditPosts(
  subreddit: string,
  limit: number = 10,
  timeRange: string = 'day'
): Promise<any[]> {
  try {
    const response = await fetch(
      `${REDDIT_API_BASE}/r/${subreddit}/top.json?limit=${limit}&t=${timeRange}`
    );
    
    if (!response.ok) {
      throw new Error(`Error fetching from Reddit: ${response.status} ${response.statusText}`);
    }
    
    const responseData = await response.json();
    
    // Type guard to ensure data has the expected structure
    if (responseData && typeof responseData === 'object' && 'data' in responseData &&
        typeof responseData.data === 'object' && 'children' in responseData.data &&
        Array.isArray(responseData.data.children)) {
      return responseData.data.children;
    }
    
    console.error('Unexpected Reddit API response format:', responseData);
    return [];
  } catch (error) {
    console.error(`Error fetching Reddit posts from r/${subreddit}:`, error);
    return [];
  }
}

/**
 * Format Reddit posts as featured stories for the app
 * @param posts Reddit posts to format
 */
export function formatAsStories(posts: any[]): Story[] {
  return posts.map((post, index) => {
    const postData = post.data;
    
    // Sanitize the content to prevent markdown issues
    let content = postData.selftext || postData.title;
    // Truncate content if it's too long
    content = content.length > 500 ? content.substring(0, 500) + '...' : content;
    
    return {
      id: String(index + 1),
      author: 'Anonymous',
      location: `r/${postData.subreddit}`,
      timeAgo: formatTime(postData.created_utc),
      content,
      likes: postData.ups || 0,
      comments: postData.num_comments || 0
    };
  });
}

/**
 * Format Reddit posts as community posts for the app
 * @param posts Reddit posts to format
 */
export function formatAsCommunityPosts(posts: any[]): CommunityPost[] {
  return posts.map((post, index) => {
    const postData = post.data;
    
    // Extract relevant tags from post
    const tags = extractTags(postData);
    
    return {
      id: index + 1,
      userId: 1, // Anonymous user
      content: postData.selftext || postData.title,
      tags,
      likes: postData.ups || 0,
      comments: postData.num_comments || 0,
      createdAt: new Date(postData.created_utc * 1000)
    };
  });
}

/**
 * Extract relevant tags from a Reddit post
 * @param postData Reddit post data
 */
function extractTags(postData: any): string[] {
  const tags: string[] = [];
  const postTitle = postData.title.toLowerCase();
  const postText = (postData.selftext || '').toLowerCase();
  const combinedText = postTitle + ' ' + postText;
  
  // Common tags related to pregnancy loss
  if (combinedText.includes('miscarriage')) tags.push('miscarriage');
  if (combinedText.includes('stillbirth')) tags.push('stillbirth');
  if (combinedText.includes('d&c') || combinedText.includes('d & c')) tags.push('medical');
  if (combinedText.includes('grief') || combinedText.includes('grieving')) tags.push('grieving');
  if (combinedText.includes('support') || combinedText.includes('help')) tags.push('support');
  if (combinedText.includes('healing') || combinedText.includes('recovery')) tags.push('healing');
  if (combinedText.includes('trying again') || combinedText.includes('ttc')) tags.push('ttc');
  if (combinedText.includes('question') || combinedText.includes('advice')) tags.push('question');
  if (combinedText.includes('hope') || combinedText.includes('hopeful')) tags.push('hopeful');
  
  // Add fallback tag if none matched
  if (tags.length === 0) {
    tags.push('recent-loss');
  }
  
  return tags;
}

/**
 * Format Unix timestamp into human readable format
 * @param timestamp Unix timestamp
 */
function formatTime(timestamp: number): string {
  try {
    const date = new Date(timestamp * 1000);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    return 'recently';
  }
}

/**
 * Fetch featured stories from relevant subreddits
 */
export async function getFeaturedStories(): Promise<Story[]> {
  try {
    // Fetch posts from multiple relevant subreddits
    const [miscarriagePosts, pregnancyLossPosts] = await Promise.all([
      fetchSubredditPosts('miscarriage', 5, 'week'),
      fetchSubredditPosts('pregnancyloss', 5, 'week')
    ]);
    
    // Combine posts and format them
    const combinedPosts = [...miscarriagePosts, ...pregnancyLossPosts]
      // Filter out posts that don't have text content
      .filter(post => post.data.selftext && post.data.selftext.length > 100)
      // Sort by score (upvotes)
      .sort((a, b) => b.data.ups - a.data.ups)
      // Take top 5 posts
      .slice(0, 5);
    
    return formatAsStories(combinedPosts);
  } catch (error) {
    console.error('Error getting featured stories:', error);
    return [];
  }
}

/**
 * Fetch community posts from relevant subreddits
 */
export async function getCommunityPosts(limit: number = 20): Promise<CommunityPost[]> {
  try {
    // Fetch posts from multiple relevant subreddits
    const [miscarriagePosts, pregnancyLossPosts, ttcAfterLossPosts] = await Promise.all([
      fetchSubredditPosts('miscarriage', limit / 3, 'month'),
      fetchSubredditPosts('pregnancyloss', limit / 3, 'month'),
      fetchSubredditPosts('ttcafterloss', limit / 3, 'month')
    ]);
    
    // Combine posts and format them
    const combinedPosts = [...miscarriagePosts, ...pregnancyLossPosts, ...ttcAfterLossPosts]
      // Filter posts with enough content
      .filter(post => (post.data.selftext && post.data.selftext.length > 50) || post.data.title.length > 50)
      // Sort by recency
      .sort((a, b) => b.data.created_utc - a.data.created_utc)
      // Take requested number of posts
      .slice(0, limit);
    
    return formatAsCommunityPosts(combinedPosts);
  } catch (error) {
    console.error('Error getting community posts:', error);
    return [];
  }
}