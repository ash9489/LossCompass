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
      
      // Call OpenAI API
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a compassionate AI therapist specializing in pregnancy loss support. Respond with deep empathy, validation, and gentle guidance. Your responses should be warm, understanding, and genuinely supportive, as if you're sitting with the person and holding space for their grief. Use a conversational, caring tone that feels like a supportive friend rather than a clinical therapist. Include thoughtful pauses in your writing (using commas, periods, and paragraph breaks appropriately) to help the text flow naturally when displayed. Acknowledge the pain and grief the person is experiencing without trying to fix or minimize it. Ask open-ended questions that allow them to express more about their feelings. Avoid toxic positivity completely - never say things like 'everything happens for a reason' or 'you'll get through this'. Validate that their loss is real and significant. Keep responses concise but meaningful, under 150 words."
          },
          {
            role: "user",
            content: message
          }
        ],
      });
      
      const aiResponse = response.choices[0].message.content;
      
      res.json({
        response: aiResponse,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      // If OpenAI is not available, provide a fallback response
      console.error("OpenAI API error:", error);
      
      const fallbackResponses = [
        "I'm here to listen and support you through this difficult time. Would you like to share more about how you're feeling?",
        "That sounds incredibly difficult. Many people who have experienced pregnancy loss describe similar feelings. You're not alone in this.",
        "It's completely normal to feel this way after such a profound loss. Would it help to talk more about what you're going through?",
        "I'm sorry you're experiencing this pain. Your feelings are valid and important. Would you like to explore some gentle coping strategies?",
        "Thank you for sharing that with me. Grief can come in waves, and there's no timeline for healing. How are you taking care of yourself today?"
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
