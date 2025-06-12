import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Base user model with auth info
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  relationship: text("relationship").notNull(), // mother, father, other
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  tags: text("tags").array(), // miscarriage, stillbirth, etc.
});

export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  mood: text("mood").notNull(), // grieving, overwhelmed, numb, hopeful
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  tags: text("tags").array(), // healing, support, etc. 
  likes: integer("likes").default(0),
  comments: integer("comments").default(0),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  moderatorId: integer("moderator_id").references(() => users.id),
  moderatorNote: text("moderator_note"),
  moderatedAt: timestamp("moderated_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiConversations = pgTable("ai_conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  messages: json("messages").notNull(), // array of message objects
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true });
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true });
export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({ id: true, likes: true, comments: true, status: true, moderatorId: true, moderatorNote: true, moderatedAt: true, createdAt: true });
export const insertAIConversationSchema = createInsertSchema(aiConversations).omit({ id: true, createdAt: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;

export type InsertAIConversation = z.infer<typeof insertAIConversationSchema>;
export type AIConversation = typeof aiConversations.$inferSelect;

// API Types
export type Message = {
  role: 'user' | 'ai' | 'assistant';
  content: string;
  timestamp: string;
};

// UI Types
export type Tool = {
  id: string;
  name: string;
  description: string;
  icon: string;
  bgColor: string;
  route: string;
};

export type Story = {
  id: string;
  author: string;
  location: string;
  timeAgo: string;
  content: string;
  likes: number;
  comments: number;
  redditUrl?: string;
};

export type Relationship = 'mother' | 'father' | 'other';

export type Mood = 'grieving' | 'overwhelmed' | 'numb' | 'hopeful';

export type Tag = {
  id: string;
  name: string;
};

export type Resource = {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'article' | 'guide' | 'support';
  action: string;
  actionLabel: string;
};

export type ModerationAction = {
  postId: number;
  action: 'approve' | 'reject';
  moderatorNote?: string;
};

export type PostStatus = 'pending' | 'approved' | 'rejected';
