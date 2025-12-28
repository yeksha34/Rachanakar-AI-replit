import { db } from "./db";
import { 
  users, worlds, bots, botPlatformContent, botImages,
  type World, type InsertWorld,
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
  duplicateBot(id: number, userId: string): Promise<Bot>;

  // Bot Platform Content
  getBotPlatformContent(botId: number): Promise<BotPlatformContent[]>;
  getBotPlatformContentByPlatform(botId: number, platform: string): Promise<BotPlatformContent | undefined>;
  upsertBotPlatformContent(content: InsertBotPlatformContent): Promise<BotPlatformContent>;
  updateBotPlatformContent(id: number, updates: Partial<InsertBotPlatformContent>): Promise<BotPlatformContent>;

  // Bot Images
  getBotImages(botId: number): Promise<BotImage[]>;
  getBotImagesByType(botId: number, type: string): Promise<BotImage | undefined>;
  createBotImage(image: InsertBotImage): Promise<BotImage>;
  updateBotImage(id: number, updates: Partial<InsertBotImage>): Promise<BotImage>;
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
    const [updatedBot] = await db.update(bots).set({ ...bot, updatedAt: new Date() }).where(eq(bots.id, id)).returning();
    return updatedBot;
  }

  async deleteBot(id: number): Promise<void> {
    // Cascade delete is handled by database constraints
    await db.delete(bots).where(eq(bots.id, id));
  }

  async duplicateBot(id: number, userId: string): Promise<Bot> {
    const original = await this.getBot(id);
    if (!original) throw new Error("Bot not found");

    // Create new bot with same properties
    const [newBot] = await db.insert(bots).values({
      name: `${original.name} (Copy)`,
      description: original.description,
      worldName: original.worldName,
      worldId: original.worldId,
      userId,
      personality: original.personality,
      dialogueStyle: original.dialogueStyle,
      scenarioHooks: original.scenarioHooks,
      language: original.language,
      nsfwText: original.nsfwText,
      status: 'draft', // New duplicates start as draft
      tags: original.tags,
    }).returning();

    // Copy platform content
    const platformContents = await this.getBotPlatformContent(id);
    for (const content of platformContents) {
      await db.insert(botPlatformContent).values({
        ...content,
        id: undefined,
        botId: newBot.id,
        updatedAt: new Date(),
      });
    }

    // Copy images
    const images = await this.getBotImages(id);
    for (const image of images) {
      await db.insert(botImages).values({
        ...image,
        id: undefined,
        botId: newBot.id,
        updatedAt: new Date(),
      });
    }

    return newBot;
  }

  // Platform Content
  async getBotPlatformContent(botId: number): Promise<BotPlatformContent[]> {
    return await db.select().from(botPlatformContent).where(eq(botPlatformContent.botId, botId));
  }

  async getBotPlatformContentByPlatform(botId: number, platform: string): Promise<BotPlatformContent | undefined> {
    const [content] = await db.select().from(botPlatformContent)
      .where(and(eq(botPlatformContent.botId, botId), eq(botPlatformContent.platform, platform)));
    return content;
  }

  async upsertBotPlatformContent(content: InsertBotPlatformContent): Promise<BotPlatformContent> {
    const existing = await this.getBotPlatformContentByPlatform(content.botId, content.platform);

    if (existing) {
      return await this.updateBotPlatformContent(existing.id, content);
    } else {
      const [newContent] = await db.insert(botPlatformContent).values(content).returning();
      return newContent;
    }
  }

  async updateBotPlatformContent(id: number, updates: Partial<InsertBotPlatformContent>): Promise<BotPlatformContent> {
    const [updated] = await db.update(botPlatformContent)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(botPlatformContent.id, id))
      .returning();
    return updated;
  }

  // Images
  async getBotImages(botId: number): Promise<BotImage[]> {
    return await db.select().from(botImages).where(eq(botImages.botId, botId)).orderBy(botImages.type);
  }

  async getBotImagesByType(botId: number, type: string): Promise<BotImage | undefined> {
    const [image] = await db.select().from(botImages)
      .where(and(eq(botImages.botId, botId), eq(botImages.type, type)));
    return image;
  }

  async createBotImage(image: InsertBotImage): Promise<BotImage> {
    const [newImage] = await db.insert(botImages).values(image).returning();
    return newImage;
  }

  async updateBotImage(id: number, updates: Partial<InsertBotImage>): Promise<BotImage> {
    const [updated] = await db.update(botImages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(botImages.id, id))
      .returning();
    return updated;
  }

  async deleteBotImage(id: number): Promise<void> {
    await db.delete(botImages).where(eq(botImages.id, id));
  }
}

export const storage = new DatabaseStorage();
