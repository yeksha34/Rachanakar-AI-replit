import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";
export * from "./models/chat";

export const worlds = pgTable("worlds", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  userId: varchar("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bots = pgTable("bots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  worldName: text("world_name"), // Direct world name assignment (string-based)
  worldId: integer("world_id").references(() => worlds.id),
  userId: varchar("user_id").notNull(),
  
  // Behavioral definition
  personality: text("personality"),
  dialogueStyle: text("dialogue_style"),
  scenarioHooks: text("scenario_hooks").array(), // Array of scenario triggers
  
  language: text("language").default('en'), // 'en' or 'hi'
  nsfwText: boolean("nsfw_text").default(false),
  status: text("status").default('draft'), // 'draft' | 'finalized'
  tags: text("tags").array(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Platform-specific content with strongly-typed fields
export const botPlatformContent = pgTable("bot_platform_content", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: 'cascade' }),
  platform: text("platform").notNull(), // 'character_ai' | 'janitor_ai' | 'novel_ai' | 'ai_dungeon' | 'crushon_ai'
  
  // Generic fields (all platforms)
  name: text("name"),
  shortDescription: text("short_description"),
  
  // Character.AI specific
  longDescription: text("long_description"),
  greeting: text("greeting"),
  exampleDialogues: jsonb("example_dialogues"), // Array of { user, bot } exchanges
  
  // Janitor.AI specific
  personality: text("personality"),
  scenario: text("scenario"),
  firstMessage: text("first_message"),
  
  // Novel.AI specific
  characterDescription: text("character_description"),
  dialogueStyle: text("dialogue_style"),
  loreNotes: text("lore_notes"),
  
  // AI Dungeon specific
  characterCard: jsonb("character_card"), // Structured: traits, goals, personality
  scenarioPrompt: text("scenario_prompt"),
  
  // CrushOn.AI specific
  introduction: text("introduction"),
  appearance: text("appearance"),
  narrativeModel: text("narrative_model"),
  
  // Shared fields
  platformTags: text("platform_tags").array(),
  isLocked: boolean("is_locked").default(false),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const botImages = pgTable("bot_images", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // 'character' | 'background' | 'scenario'
  
  imageUrl: text("image_url"),
  metaPrompt: text("meta_prompt"), // Original generation prompt
  
  // Metadata
  nsfwImage: boolean("nsfw_image").default(false),
  isLocked: boolean("is_locked").default(false),
  isBlurred: boolean("is_blurred").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const worldsRelations = relations(worlds, ({ many }) => ({
  bots: many(bots),
}));

export const botsRelations = relations(bots, ({ one, many }) => ({
  world: one(worlds, {
    fields: [bots.worldId],
    references: [worlds.id],
  }),
  platformContent: many(botPlatformContent),
  images: many(botImages),
}));

export const botPlatformContentRelations = relations(botPlatformContent, ({ one }) => ({
  bot: one(bots, {
    fields: [botPlatformContent.botId],
    references: [bots.id],
  }),
}));

export const botImagesRelations = relations(botImages, ({ one }) => ({
  bot: one(bots, {
    fields: [botImages.botId],
    references: [bots.id],
  }),
}));

// Schemas
export const insertWorldSchema = createInsertSchema(worlds).omit({ id: true, createdAt: true });

export const insertBotSchema = createInsertSchema(bots).omit({ id: true, createdAt: true, updatedAt: true });

export const insertBotPlatformContentSchema = createInsertSchema(botPlatformContent).omit({ id: true, updatedAt: true });

export const insertBotImageSchema = createInsertSchema(botImages).omit({ id: true, createdAt: true, updatedAt: true });

// Types
export type World = typeof worlds.$inferSelect;
export type InsertWorld = z.infer<typeof insertWorldSchema>;

export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;

export type BotPlatformContent = typeof botPlatformContent.$inferSelect;
export type InsertBotPlatformContent = z.infer<typeof insertBotPlatformContentSchema>;

export type BotImage = typeof botImages.$inferSelect;
export type InsertBotImage = z.infer<typeof insertBotImageSchema>;

// Platform-specific types
export interface CharacterAIContent {
  name: string;
  shortDescription: string;
  longDescription: string;
  greeting: string;
  exampleDialogues?: Array<{ user: string; bot: string }>;
}

export interface JanitorAIContent {
  name: string;
  personality: string;
  scenario: string;
  firstMessage: string;
}

export interface NovelAIContent {
  characterDescription: string;
  scenario: string;
  dialogueStyle: string;
  loreNotes?: string;
}

export interface AIDungeonContent {
  characterCard: { traits: string[]; goals: string[]; personality: string };
  scenarioPrompt: string;
}

export interface CrushOnAIContent {
  name: string;
  introduction: string;
  scenario: string;
  appearance: string;
  personality: string;
  greeting: string;
  narrativeModel?: string;
}
