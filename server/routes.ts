import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertUserProfileSchema, 
  insertJournalEntrySchema, 
  insertCommunityPostSchema,
  insertAIConversationSchema,
  insertUserSessionSchema,
  insertUserEventSchema,
  insertFeatureAnalyticsSchema
} from "@shared/schema";
import OpenAI from "openai";
import z from "zod";
import { getFeaturedStories, getCommunityPosts } from "./services/redditService";

// Initialize OpenAI client
// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

// Function to extract user context from conversation history
function extractUserContext(messages: any[]): string | null {
  const userMessages = messages.filter(msg => msg.role === 'user');
  if (userMessages.length === 0) return null;
  
  const context: string[] = [];
  
  // Extract key details from user messages
  userMessages.forEach(msg => {
    const content = msg.content.toLowerCase();
    
    // Extract names
    const nameMatch = content.match(/(?:i'm|im|my name is|i am) ([a-zA-Z]+)/);
    if (nameMatch) {
      context.push(`User's name: ${nameMatch[1]}`);
    }
    
    // Extract loss details
    if (content.includes('lost') && (content.includes('week') || content.includes('month'))) {
      const timeMatch = content.match(/(\d+)\s*(week|month)s?\s*ago/);
      const gestationMatch = content.match(/at\s*(\d+)\s*week/);
      
      if (timeMatch) {
        context.push(`Lost baby ${timeMatch[1]} ${timeMatch[2]}s ago`);
      }
      if (gestationMatch) {
        context.push(`Loss occurred at ${gestationMatch[1]} weeks gestation`);
      }
    }
    
    // Extract emotional themes
    if (content.includes('guilt') || content.includes('blame')) {
      context.push('Struggling with guilt/self-blame');
    }
    if (content.includes('angry') || content.includes('anger')) {
      context.push('Experiencing anger');
    }
    if (content.includes('dream') || content.includes('dreams')) {
      context.push('Having dreams about baby');
    }
    if (content.includes('work') || content.includes('job')) {
      context.push('Concerns about work/returning to work');
    }
    
    // Extract what helps
    if (content.includes('breathing') && (content.includes('help') || content.includes('better'))) {
      context.push('Breathing techniques have been helpful');
    }
    if (content.includes('grounding') && (content.includes('help') || content.includes('better'))) {
      context.push('Grounding techniques have been helpful');
    }
  });
  
  // Remove duplicates
  const uniqueContext = context.filter((item, index) => context.indexOf(item) === index);
  
  return uniqueContext.length > 0 ? uniqueContext.join('. ') : null;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json({ id: user.id, username: user.username, relationship: user.relationship });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create user" });
      }
    }
  });
  
  // User profile routes
  app.post("/api/users/:userId/profile", async (req, res) => {
    try {
      const { userId } = req.params;
      const profileData = insertUserProfileSchema.parse({
        ...req.body,
        userId: parseInt(userId)
      });
      
      const user = await storage.getUser(parseInt(userId));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const profile = await storage.createUserProfile(profileData);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create profile" });
      }
    }
  });
  
  app.patch("/api/users/:userId/tags", async (req, res) => {
    try {
      const { userId } = req.params;
      const { tags } = req.body;
      
      if (!Array.isArray(tags)) {
        return res.status(400).json({ message: "Tags must be an array" });
      }
      
      const profile = await storage.updateUserTags(parseInt(userId), tags);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to update tags" });
    }
  });
  
  app.get("/api/users/:userId/profile", async (req, res) => {
    try {
      const { userId } = req.params;
      const profile = await storage.getUserProfile(parseInt(userId));
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });
  
  // Journal entry routes
  app.post("/api/journal", async (req, res) => {
    try {
      const entryData = insertJournalEntrySchema.parse(req.body);
      const entry = await storage.createJournalEntry(entryData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create journal entry" });
      }
    }
  });
  
  app.get("/api/users/:userId/journal", async (req, res) => {
    try {
      const { userId } = req.params;
      const entries = await storage.getJournalEntriesByUserId(parseInt(userId));
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });
  
  // Reddit integration routes
  app.get("/api/reddit/stories", async (req, res) => {
    try {
      const stories = await getFeaturedStories();
      res.json(stories);
    } catch (error) {
      console.error("Error fetching Reddit stories:", error);
      res.status(500).json({ message: "Failed to fetch stories from Reddit" });
    }
  });

  app.get("/api/reddit/community", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const posts = await getCommunityPosts(limit);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching Reddit community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts from Reddit" });
    }
  });

  // Community post routes
  app.post("/api/community", async (req, res) => {
    try {
      const postData = insertCommunityPostSchema.parse(req.body);
      const post = await storage.createCommunityPost(postData);
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create community post" });
      }
    }
  });
  
  app.get("/api/community", async (req, res) => {
    try {
      const { limit, tag } = req.query;
      
      if (tag && typeof tag === 'string') {
        // For now, we still use local storage for tag filtering
        // In the future, we could add tag filtering to the Reddit API
        const posts = await storage.getCommunityPostsByTag(tag);
        return res.json(posts);
      }
      
      // Try to get posts from Reddit first
      try {
        const limitNum = limit ? parseInt(limit as string) : 20;
        const redditPosts = await getCommunityPosts(limitNum);
        
        if (redditPosts && redditPosts.length > 0) {
          return res.json(redditPosts);
        }
      } catch (redditError) {
        console.error("Failed to fetch from Reddit, falling back to local storage:", redditError);
      }
      
      // Fall back to local storage if Reddit fails
      const limitNum = limit ? parseInt(limit as string) : undefined;
      const posts = await storage.getCommunityPosts(limitNum);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });
  
  app.post("/api/community/:postId/like", async (req, res) => {
    try {
      const { postId } = req.params;
      const post = await storage.likeCommunityPost(parseInt(postId));
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Failed to like post" });
    }
  });

  // Moderation endpoints
  app.get("/api/moderation/pending", async (req, res) => {
    try {
      const posts = await storage.getPendingPosts();
      res.json(posts);
    } catch (error) {
      console.error("Failed to fetch pending posts:", error);
      res.status(500).json({ error: "Failed to fetch pending posts" });
    }
  });

  app.post("/api/moderation/:id/moderate", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const { action, moderatorNote } = req.body;
      const moderatorId = 1; // For now, use a default moderator ID
      
      if (!action || !['approve', 'reject'].includes(action)) {
        return res.status(400).json({ error: "Invalid action. Must be 'approve' or 'reject'" });
      }
      
      const post = await storage.moderatePost(postId, action, moderatorId, moderatorNote);
      if (!post) {
        return res.status(404).json({ error: "Post not found or already moderated" });
      }
      
      res.json(post);
    } catch (error) {
      console.error("Failed to moderate post:", error);
      res.status(500).json({ error: "Failed to moderate post" });
    }
  });
  
  // AI conversation routes
  app.post("/api/ai/conversations", async (req, res) => {
    try {
      const conversationData = insertAIConversationSchema.parse(req.body);
      const conversation = await storage.createAIConversation(conversationData);
      res.status(201).json(conversation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create AI conversation" });
      }
    }
  });
  
  app.get("/api/users/:userId/ai/conversations", async (req, res) => {
    try {
      const { userId } = req.params;
      const conversations = await storage.getAIConversationsByUserId(parseInt(userId));
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch AI conversations" });
    }
  });
  
  app.post("/api/ai/message", async (req, res) => {
    try {
      const { userId, message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Invalid message" });
      }
      
      // Get current session conversation for this user
      const conversations = await storage.getAIConversationsByUserId(userId);
      const conversationHistory: Array<{role: 'system' | 'user' | 'assistant'; content: string}> = [];
      
      // Add system message
      conversationHistory.push({
        role: "system",
        content: "You are a therapeutic AI companion for pregnancy loss. Use Rosebud's affirming therapeutic style. MANDATORY RESPONSE FORMAT:\n\nSTART WITH AFFIRMATION:\n'It takes courage to share something so deeply personal with me. Your feelings about these dreams are completely valid and understandable.'\n\nTHEN REFLECT THEIR EMOTIONS:\n'I can hear how these dreams bring you both moments of beautiful connection and times of confusion and sadness.'\n\nEND WITH ONE THERAPEUTIC QUESTION:\n'When you have those peaceful dreams, what do you think your heart is trying to tell you?'\n\nEXAMPLE RESPONSE:\n'It takes real courage to share something so personal. What you're experiencing with these dreams makes complete sense - grief often visits us in our sleep. I can hear how your heart holds both the beauty of connection and the pain of loss. When you wake up from the peaceful dreams, what feelings stay with you?'\n\nNEVER be clinical. Always affirm their bravery in sharing. Focus on emotional exploration."
      });
      
      // Add context from previous sessions without replaying old chats
      if (conversations.length > 0) {
        // Get all previous conversations and extract context only
        const allMessages: any[] = [];
        conversations.forEach(conversation => {
          const messages = conversation.messages as any[];
          if (messages && messages.length > 0) {
            allMessages.push(...messages);
          }
        });
        
        if (allMessages.length > 0) {
          // Extract user context from ALL previous sessions
          const userMessages = allMessages.filter(msg => msg.role === 'user');
          const contextDetails: string[] = [];
          
          userMessages.forEach(msg => {
            const content = msg.content.toLowerCase();
            
            // Extract names
            const nameMatch = content.match(/(?:i'm|im|my name is|i am) ([a-zA-Z]+)/);
            if (nameMatch) {
              contextDetails.push(`User's name: ${nameMatch[1]}`);
            }
            
            // Extract loss details
            if (content.includes('lost') && (content.includes('week') || content.includes('month'))) {
              const timeMatch = content.match(/(\d+)\s*(week|month)s?\s*ago/);
              const gestationMatch = content.match(/at\s*(\d+)\s*week/);
              
              if (timeMatch) {
                contextDetails.push(`Lost baby ${timeMatch[1]} ${timeMatch[2]}s ago`);
              }
              if (gestationMatch) {
                contextDetails.push(`Loss occurred at ${gestationMatch[1]} weeks gestation`);
              }
            }
            
            // Extract emotional themes and concerns
            if (content.includes('guilt') || content.includes('blame')) {
              contextDetails.push('Has struggled with guilt/self-blame');
            }
            if (content.includes('angry') || content.includes('anger')) {
              contextDetails.push('Has experienced anger');
            }
            if (content.includes('dream') || content.includes('dreams')) {
              contextDetails.push('Has dreams about baby');
            }
            if (content.includes('work') || content.includes('job')) {
              contextDetails.push('Has concerns about work/returning to work');
            }
            if (content.includes('triggered') || content.includes('trigger')) {
              contextDetails.push('Gets triggered by pregnancy reminders');
            }
            if (content.includes('people ask') || content.includes('questions')) {
              contextDetails.push('Struggles with insensitive questions from others');
            }
            
            // Extract what helps
            if (content.includes('breathing') && (content.includes('help') || content.includes('better'))) {
              contextDetails.push('Breathing techniques have been helpful');
            }
            if (content.includes('grounding') && (content.includes('help') || content.includes('better'))) {
              contextDetails.push('Grounding techniques have been helpful');
            }
          });
          
          // Remove duplicates and add context to conversation history
          const uniqueContext = contextDetails.filter((item, index) => contextDetails.indexOf(item) === index);
          if (uniqueContext.length > 0) {
            conversationHistory.push({
              role: "system",
              content: `BACKGROUND CONTEXT: ${uniqueContext.join('. ')}. This user has shared these details in previous sessions. Reference them naturally to show continuity in your therapeutic relationship, but start fresh with this new conversation.`
            });
          }
        }
        
        // Only include the CURRENT conversation messages, not old ones
        const currentConversation = conversations[conversations.length - 1];
        const currentMessages = currentConversation.messages as any[];
        
        if (currentMessages && currentMessages.length > 0) {
          // Add only messages from the current session
          const sessionMessages = currentMessages
            .filter(msg => msg.content && msg.content.trim().length > 0)
            .map(msg => ({
              role: msg.role === 'ai' ? 'assistant' as const : 
                    msg.role === 'user' ? 'user' as const : 'system' as const,
              content: String(msg.content)
            }));
          
          conversationHistory.push(...sessionMessages);
        }
      }
      
      // Add current user message
      conversationHistory.push({
        role: "user",
        content: message
      });
      

      
      // Call OpenAI API with conversation history
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: conversationHistory,
      });
      
      const aiResponse = response.choices[0].message.content || "";
      
      // Save conversation to storage
      let conversationId;
      if (conversations.length === 0) {
        // Create new conversation
        const newConversation = await storage.createAIConversation({
          userId,
          messages: [
            { role: "user", content: message, timestamp: new Date().toISOString() },
            { role: "ai", content: aiResponse, timestamp: new Date().toISOString() }
          ]
        });
        conversationId = newConversation.id;
      } else {
        // Add to existing conversation
        const existingConversation = conversations[conversations.length - 1];
        await storage.addMessageToConversation(existingConversation.id, 
          { role: "user", content: message, timestamp: new Date().toISOString() }
        );
        await storage.addMessageToConversation(existingConversation.id, 
          { role: "ai", content: aiResponse, timestamp: new Date().toISOString() }
        );
        conversationId = existingConversation.id;
      }
      
      res.json({
        response: aiResponse,
        timestamp: new Date().toISOString(),
        conversationId
      });
    } catch (error) {
      // If OpenAI is not available, provide a fallback response
      console.error("OpenAI API error:", error);
      
      const fallbackResponses = [
        "I hear that you're reaching out for support right now. Often when we're struggling, our minds crave connection but also feel vulnerable about opening up. I think starting with just one feeling you're carrying today would help us build from there.",
        "You're taking a brave step by being here. The fact that you're seeking support suggests you're ready to process something difficult, even if it feels overwhelming. Try naming the strongest emotion you felt today - grief, anger, emptiness, or something else entirely.",
        "I notice you're choosing to connect rather than isolate, which shows remarkable strength during pain. Your willingness to reach out often means you're ready for a different kind of conversation with your feelings. What's one thing about today that felt heavier than usual?",
        "You're here because something inside you knows you deserve support and understanding. The hardest part of grief is often feeling like we should be 'better' by now or handle it differently. I want you to tell me about one moment today when the loss felt most present."
      ];
      
      const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      
      res.json({
        response: randomResponse,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Authentication routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password required' });
      }

      const user = await storage.authenticateUser(username, password);
      
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // In production, set up proper session/JWT here
      res.json({ 
        id: user.id, 
        username: user.username, 
        relationship: user.relationship 
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  });

  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { username, password, relationship } = req.body;
      
      if (!username || !password || !relationship) {
        return res.status(400).json({ message: 'Username, password, and relationship required' });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(409).json({ message: 'Username already exists' });
      }

      // Create new user
      const user = await storage.createUser({ username, password, relationship });
      
      res.json({ 
        id: user.id, 
        username: user.username, 
        relationship: user.relationship 
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Analytics API Routes
  
  // Session tracking
  app.post('/api/analytics/sessions', async (req, res) => {
    try {
      const sessionData = insertUserSessionSchema.parse(req.body);
      const session = await storage.createUserSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        console.error('Create session error:', error);
        res.status(500).json({ message: 'Failed to create user session' });
      }
    }
  });

  app.get('/api/analytics/sessions/:userId/active', async (req, res) => {
    try {
      const { userId } = req.params;
      const session = await storage.getActiveUserSession(parseInt(userId));
      
      if (!session) {
        return res.status(404).json({ message: 'No active session found' });
      }
      
      res.json(session);
    } catch (error) {
      console.error('Get active session error:', error);
      res.status(500).json({ message: 'Failed to get active session' });
    }
  });

  // Test route to verify routing is working
  app.put('/api/analytics/test-heartbeat', async (req, res) => {
    console.log('TEST HEARTBEAT ROUTE HIT!');
    res.json({ message: 'Test heartbeat working!' });
  });

  app.put('/api/analytics/sessions/:sessionId/heartbeat', async (req, res) => {
    console.log('HEARTBEAT ENDPOINT HIT:', req.params.sessionId, req.body);
    try {
      const { sessionId } = req.params;
      const { duration, isActive } = req.body;
      
      console.log('Parsed params:', { sessionId, duration, isActive });
      
      if (typeof duration !== 'number' || typeof isActive !== 'boolean') {
        console.log('Validation failed:', typeof duration, typeof isActive);
        return res.status(400).json({ message: 'Duration (number) and isActive (boolean) are required' });
      }
      
      const session = await storage.updateSessionHeartbeat(sessionId, duration, isActive);
      console.log('Storage result:', session);
      
      if (!session) {
        console.log('Session not found for:', sessionId);
        return res.status(404).json({ message: 'Session not found' });
      }
      
      console.log('Returning session:', session);
      res.json(session);
    } catch (error) {
      console.error('Update session heartbeat error:', error);
      res.status(500).json({ message: 'Failed to update session heartbeat' });
    }
  });

  app.put('/api/analytics/sessions/:sessionId/end', async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { duration } = req.body;
      
      if (!duration || typeof duration !== 'number') {
        return res.status(400).json({ message: 'Duration in seconds is required' });
      }
      
      const session = await storage.endUserSession(sessionId, new Date(), duration);
      
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }
      
      res.json(session);
    } catch (error) {
      console.error('End session error:', error);
      res.status(500).json({ message: 'Failed to end session' });
    }
  });

  // Event tracking
  app.post('/api/analytics/events', async (req, res) => {
    try {
      const eventData = insertUserEventSchema.parse(req.body);
      const event = await storage.logUserEvent(eventData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.message });
      } else {
        console.error('Log event error:', error);
        res.status(500).json({ message: 'Failed to log user event' });
      }
    }
  });

  app.get('/api/analytics/events/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { limit } = req.query;
      const limitNum = limit ? parseInt(limit as string) : undefined;
      
      const events = await storage.getUserEvents(parseInt(userId), limitNum);
      res.json(events);
    } catch (error) {
      console.error('Get user events error:', error);
      res.status(500).json({ message: 'Failed to get user events' });
    }
  });

  app.get('/api/analytics/events/type/:eventType', async (req, res) => {
    try {
      const { eventType } = req.params;
      const { limit } = req.query;
      const limitNum = limit ? parseInt(limit as string) : undefined;
      
      const events = await storage.getEventsByType(eventType, limitNum);
      res.json(events);
    } catch (error) {
      console.error('Get events by type error:', error);
      res.status(500).json({ message: 'Failed to get events by type' });
    }
  });

  // Feature analytics
  app.post('/api/analytics/features', async (req, res) => {
    try {
      const { userId, featureName, timeSpent } = req.body;
      
      if (!userId || !featureName || typeof timeSpent !== 'number') {
        return res.status(400).json({ message: 'userId, featureName, and timeSpent are required' });
      }
      
      const analytics = await storage.updateFeatureUsage(userId, featureName, timeSpent);
      res.json(analytics);
    } catch (error) {
      console.error('Update feature usage error:', error);
      res.status(500).json({ message: 'Failed to update feature usage' });
    }
  });

  app.get('/api/analytics/features/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const analytics = await storage.getFeatureAnalytics(parseInt(userId));
      res.json(analytics);
    } catch (error) {
      console.error('Get feature analytics error:', error);
      res.status(500).json({ message: 'Failed to get feature analytics' });
    }
  });

  // Analytics dashboard queries
  app.get('/api/analytics/users/:userId/stats', async (req, res) => {
    try {
      const { userId } = req.params;
      const stats = await storage.getUserActivityStats(parseInt(userId));
      res.json(stats);
    } catch (error) {
      console.error('Get user activity stats error:', error);
      res.status(500).json({ message: 'Failed to get user activity stats' });
    }
  });

  app.get('/api/analytics/app-usage', async (req, res) => {
    try {
      const stats = await storage.getAppUsageStats();
      res.json(stats);
    } catch (error) {
      console.error('Get app usage stats error:', error);
      res.status(500).json({ message: 'Failed to get app usage stats' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
