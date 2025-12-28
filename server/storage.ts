import { db } from "./db";
import { 
  users, worlds, bots, botPlatformContent, botImages,
  type User, type InsertUser, type World, type InsertWorld,
  type Bot, type InsertBot, type BotPlatformContent, type InsertBotPlatformContent,
  type BotImage, type InsertBotImage
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Worlds
  getWorlds(userId: string): Promise<World[]>;
  getWorld(id: number): Promise<World | undefined>;
  createWorld(world: InsertWorld): Promise<World>;
  updateWorld(id: number, world: Partial<InsertWorld>): Promise<World>;
  deleteWorld(id: number): Promise<void>;

  // Bots
  getBots(userId: string): Promise<Bot[]>;
  getBot(id: number): Promise<Bot | undefined>;
  createBot(bot: InsertBot): Promise<Bot>;
  updateBot(id: number, bot: Partial<InsertBot>): Promise<Bot>;
  deleteBot(id: number): Promise<void>;

  // Bot Platform Content
  getBotPlatformContent(botId: number): Promise<BotPlatformContent[]>;
  upsertBotPlatformContent(content: InsertBotPlatformContent): Promise<BotPlatformContent>;

  // Bot Images
  getBotImages(botId: number): Promise<BotImage[]>;
  createBotImage(image: InsertBotImage): Promise<BotImage>;
  deleteBotImage(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Worlds
  async getWorlds(userId: string): Promise<World[]> {
    return await db.select().from(worlds).where(eq(worlds.userId, userId)).orderBy(desc(worlds.createdAt));
  }

  async getWorld(id: number): Promise<World | undefined> {
    const [world] = await db.select().from(worlds).where(eq(worlds.id, id));
    return world;
  }

  async createWorld(world: InsertWorld): Promise<World> {
    const [newWorld] = await db.insert(worlds).values(world).returning();
    return newWorld;
  }

  async updateWorld(id: number, world: Partial<InsertWorld>): Promise<World> {
    const [updatedWorld] = await db.update(worlds).set(world).where(eq(worlds.id, id)).returning();
    return updatedWorld;
  }

  async deleteWorld(id: number): Promise<void> {
    await db.delete(worlds).where(eq(worlds.id, id));
  }

  // Bots
  async getBots(userId: string): Promise<Bot[]> {
    return await db.select().from(bots).where(eq(bots.userId, userId)).orderBy(desc(bots.createdAt));
  }

  async getBot(id: number): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.id, id));
    return bot;
  }

  async createBot(bot: InsertBot): Promise<Bot> {
    const [newBot] = await db.insert(bots).values(bot).returning();
    return newBot;
  }

  async updateBot(id: number, bot: Partial<InsertBot>): Promise<Bot> {
    const [updatedBot] = await db.update(bots).set(bot).where(eq(bots.id, id)).returning();
    return updatedBot;
  }

  async deleteBot(id: number): Promise<void> {
    await db.delete(bots).where(eq(bots.id, id));
  }

  // Platform Content
  async getBotPlatformContent(botId: number): Promise<BotPlatformContent[]> {
    return await db.select().from(botPlatformContent).where(eq(botPlatformContent.botId, botId));
  }

  async upsertBotPlatformContent(content: InsertBotPlatformContent): Promise<BotPlatformContent> {
    // Check if exists
    const [existing] = await db.select().from(botPlatformContent)
      .where(and(eq(botPlatformContent.botId, content.botId), eq(botPlatformContent.platform, content.platform)));

    if (existing) {
      const [updated] = await db.update(botPlatformContent)
        .set({ content: content.content, updatedAt: new Date() })
        .where(eq(botPlatformContent.id, existing.id))
        .returning();
      return updated;
    } else {
      const [newContent] = await db.insert(botPlatformContent).values(content).returning();
      return newContent;
    }
  }

  // Images
  async getBotImages(botId: number): Promise<BotImage[]> {
    return await db.select().from(botImages).where(eq(botImages.botId, botId));
  }

  async createBotImage(image: InsertBotImage): Promise<BotImage> {
    const [newImage] = await db.insert(botImages).values(image).returning();
    return newImage;
  }

  async deleteBotImage(id: number): Promise<void> {
    await db.delete(botImages).where(eq(botImages.id, id));
  }
}

export const storage = new DatabaseStorage();
