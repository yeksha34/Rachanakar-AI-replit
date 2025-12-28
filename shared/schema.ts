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
  userId: varchar("user_id").notNull(), // From auth user.id
  createdAt: timestamp("created_at").defaultNow(),
});

export const bots = pgTable("bots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  worldId: integer("world_id").references(() => worlds.id),
  userId: varchar("user_id").notNull(),
  language: text("language").default('en'), // 'en' or 'hi'
  nsfwText: boolean("nsfw_text").default(false),
  status: text("status").default('draft'), // 'draft' | 'finalized'
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const botPlatformContent = pgTable("bot_platform_content", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: 'cascade' }),
  platform: text("platform").notNull(), // 'character_ai', 'janitor_ai', 'novel_ai', 'ai_dungeon', 'crushon_ai'
  content: jsonb("content").notNull(), // Specific fields for the platform
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const botImages = pgTable("bot_images", {
  id: serial("id").primaryKey(),
  botId: integer("bot_id").notNull().references(() => bots.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // 'character', 'background', 'scenario'
  imageUrl: text("image_url"),
  prompt: text("prompt"), // The meta prompt used
  nsfw: boolean("nsfw").default(false),
  isLocked: boolean("is_locked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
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
export const insertBotImageSchema = createInsertSchema(botImages).omit({ id: true, createdAt: true });

// Types
export type World = typeof worlds.$inferSelect;
export type InsertWorld = z.infer<typeof insertWorldSchema>;
export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;
export type BotPlatformContent = typeof botPlatformContent.$inferSelect;
export type InsertBotPlatformContent = z.infer<typeof insertBotPlatformContentSchema>;
export type BotImage = typeof botImages.$inferSelect;
export type InsertBotImage = z.infer<typeof insertBotImageSchema>;

// Request Types
export type GenerateContentRequest = {
  botId: number;
  platform: string;
};

export type GenerateImageRequest = {
  botId: number;
  type: 'character' | 'background' | 'scenario';
  prompt: string;
};
