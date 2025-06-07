import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertUserProfileSchema, 
  insertJournalEntrySchema, 
  insertCommunityPostSchema,
  insertAIConversationSchema
} from "@shared/schema";
import OpenAI from "openai";
import z from "zod";
import { getFeaturedStories, getCommunityPosts } from "./services/redditService";

// Initialize OpenAI client
// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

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
      
      // Get existing conversation history for this user
      const conversations = await storage.getAIConversationsByUserId(userId);
      const conversationHistory: Array<{role: 'system' | 'user' | 'assistant'; content: string}> = [];
      
      // Add system message
      conversationHistory.push({
        role: "system",
        content: "You are an empathetic AI therapist for pregnancy loss. CRITICAL: Build deeper therapeutic relationships by referencing specific details from previous conversations.\n\nIF THIS IS A RETURNING USER: \n1. ACKNOWLEDGE SPECIFIC DETAILS they previously shared (exact names, timeframes, feelings, situations, what helped/didn't help)\n2. REFERENCE their previous concerns directly ('You mentioned feeling like you should have done something differently about your loss at 12 weeks')\n3. ASK ONE DEEPER QUESTION that builds on their previous sharing to unlock the next emotional layer\n\nExamples of deep follow-up questions:\n- 'Sarah, you've been thinking about what you could have done differently since your loss 3 weeks ago. When those thoughts come up, what do you find yourself wishing you could say to yourself in that moment?'\n- 'Last time you mentioned the breathing helped but you're still struggling with self-blame. What would it feel like to imagine forgiving yourself, even just for one moment?'\n- 'You said the grounding technique helped a bit. I'm curious - when you felt that moment of calm, what came up for you right after?'\n\nNEVER give generic advice to returning users. Always show you remember their specific story and ask questions that help them process deeper emotions."
      });
      
      // Add conversation context for personalized responses
      if (conversations.length > 0) {
        const recentConversation = conversations[conversations.length - 1];
        const messages = recentConversation.messages as any[];
        const recentMessages = messages ? messages.slice(-20) : []; // Increased to 20 for more context
        
        // Add conversation summary for context
        if (recentMessages.length > 0) {
          conversationHistory.push({
            role: "system",
            content: `CONVERSATION CONTEXT: This user has shared personal details in previous conversations. Review their history carefully to reference specific details they've mentioned (names, timeframes, feelings, what has/hasn't helped them). Use this information to ask deeper, more personalized questions that show you remember them and help them process the next layer of their grief journey.`
          });
        }
        
        // Convert 'ai' role to 'assistant' role for OpenAI compatibility
        const convertedMessages = recentMessages
          .filter(msg => msg.content && msg.content.trim().length > 0)
          .map(msg => ({
            role: msg.role === 'ai' ? 'assistant' as const : 
                  msg.role === 'user' ? 'user' as const : 'system' as const,
            content: String(msg.content)
          }));
        
        conversationHistory.push(...convertedMessages);
      }
      
      // Add current user message
      conversationHistory.push({
        role: "user",
        content: message
      });
      
      // Debug: log conversation history being sent
      console.log('=== CONVERSATION HISTORY DEBUG ===');
      conversationHistory.forEach((msg, index) => {
        console.log(`${index}: ${msg.role} - ${msg.content.substring(0, 200)}...`);
      });
      console.log('=== END DEBUG ===');
      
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

  const httpServer = createServer(app);
  return httpServer;
}
