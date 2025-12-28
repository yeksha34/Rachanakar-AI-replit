import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import type { CharacterAIContent, JanitorAIContent, NovelAIContent, AIDungeonContent, CrushOnAIContent } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Platform-specific content generation prompts
const platformPrompts: Record<string, (botData: any) => string> = {
  character_ai: (bot) => `Generate Character.AI profile for a roleplay character.
  
Name: ${bot.name}
Description: ${bot.description}
Personality: ${bot.personality || ""}
Dialogue Style: ${bot.dialogueStyle || ""}
Tags: ${bot.tags?.join(", ") || ""}
NSFW: ${bot.nsfwText}
Language: ${bot.language === 'hi' ? 'Hindi' : 'English'}

Return ONLY a JSON object with these fields:
{
  "name": "character name",
  "shortDescription": "1 sentence summary",
  "longDescription": "2-3 paragraph character description with personality traits and background",
  "greeting": "first message the character says to the user",
  "exampleDialogues": [{"user": "example user message", "bot": "example character response"}, ...]
}`,

  janitor_ai: (bot) => `Generate Janitor.AI character definition.

Name: ${bot.name}
Description: ${bot.description}
Personality: ${bot.personality || ""}
Scenario: ${bot.scenarioHooks?.join("; ") || ""}
Tags: ${bot.tags?.join(", ") || ""}
NSFW: ${bot.nsfwText}
Language: ${bot.language === 'hi' ? 'Hindi' : 'English'}

Return ONLY a JSON object with markdown formatting:
{
  "name": "character name",
  "personality": "detailed personality description in markdown",
  "scenario": "scenario context in markdown",
  "firstMessage": "character's opening message"
}`,

  novel_ai: (bot) => `Generate Novel.AI character and scenario definitions.

Name: ${bot.name}
Description: ${bot.description}
Personality: ${bot.personality || ""}
Dialogue Style: ${bot.dialogueStyle || ""}
Scenario Hooks: ${bot.scenarioHooks?.join("; ") || ""}
Tags: ${bot.tags?.join(", ") || ""}
Language: ${bot.language === 'hi' ? 'Hindi' : 'English'}

Return ONLY a JSON object:
{
  "characterDescription": "detailed prose description of the character",
  "scenario": "narrative scenario/context block",
  "dialogueStyle": "notes on dialogue style and tone",
  "loreNotes": "optional lore and memory notes"
}`,

  ai_dungeon: (bot) => `Generate AI Dungeon character and scenario.

Name: ${bot.name}
Description: ${bot.description}
Personality: ${bot.personality || ""}
Scenario Hooks: ${bot.scenarioHooks?.join("; ") || ""}
Tags: ${bot.tags?.join(", ") || ""}

Return ONLY a JSON object:
{
  "characterCard": {
    "traits": ["trait1", "trait2", "trait3"],
    "goals": ["goal1", "goal2"],
    "personality": "personality summary"
  },
  "scenarioPrompt": "interactive narrative setup"
}`,

  crushon_ai: (bot) => `Generate CrushOn.AI character definition.

Name: ${bot.name}
Description: ${bot.description}
Personality: ${bot.personality || ""}
Dialogue Style: ${bot.dialogueStyle || ""}
Scenario: ${bot.scenarioHooks?.join("; ") || ""}
Tags: ${bot.tags?.join(", ") || ""}
NSFW: ${bot.nsfwText}

Return ONLY a JSON object:
{
  "name": "character name",
  "introduction": "introduction HTML description",
  "scenario": "scenario in custom markdown",
  "appearance": "appearance in custom markdown",
  "personality": "personality in custom markdown",
  "greeting": "opening greeting message",
  "narrativeModel": "narration style (first-person, third-person, etc.)"
}`,
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth & Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Authenticated Middleware
  const requireAuth = isAuthenticated;

  // ============= WORLDS =============
  app.get(api.worlds.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const worlds = await storage.getWorlds(userId);
    res.json(worlds);
  });

  app.post(api.worlds.create.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.worlds.create.input.parse(req.body);
      const world = await storage.createWorld({ ...input, userId });
      res.status(201).json(world);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.worlds.get.path, requireAuth, async (req, res) => {
    const world = await storage.getWorld(Number(req.params.id));
    if (!world) return res.status(404).json({ message: "World not found" });
    res.json(world);
  });

  app.delete(api.worlds.delete.path, requireAuth, async (req, res) => {
    await storage.deleteWorld(Number(req.params.id));
    res.status(204).send();
  });

  // ============= BOTS =============
  app.get(api.bots.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const bots_list = await storage.getBots(userId);
    res.json(bots_list);
  });

  app.post(api.bots.create.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.bots.create.input.parse(req.body);
      const bot = await storage.createBot({ ...input, userId });
      res.status(201).json(bot);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.bots.get.path, requireAuth, async (req, res) => {
    const botId = Number(req.params.id);
    const bot = await storage.getBot(botId);
    if (!bot) return res.status(404).json({ message: "Bot not found" });
    
    const platformContent = await storage.getBotPlatformContent(botId);
    const images = await storage.getBotImages(botId);
    
    res.json({ ...bot, platformContent, images });
  });

  app.put(api.bots.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.bots.update.input.parse(req.body);
      const bot = await storage.updateBot(Number(req.params.id), input);
      res.json(bot);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.bots.delete.path, requireAuth, async (req, res) => {
    await storage.deleteBot(Number(req.params.id));
    res.status(204).send();
  });

  // Duplicate bot
  app.post("/api/bots/:id/duplicate", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const duplicated = await storage.duplicateBot(Number(req.params.id), userId);
      res.status(201).json(duplicated);
    } catch (error: any) {
      res.status(error.message === "Bot not found" ? 404 : 500).json({ message: error.message });
    }
  });

  // ============= PLATFORM CONTENT GENERATION =============
  app.post(api.bots.generateContent.path, requireAuth, async (req, res) => {
    try {
      const botId = Number(req.params.id);
      const { platform } = req.body;
      const bot = await storage.getBot(botId);
      if (!bot) return res.status(404).json({ message: "Bot not found" });

      const platformKey = platform.toLowerCase().replace(/\s+/g, '_');
      const promptFn = platformPrompts[platformKey];
      if (!promptFn) {
        return res.status(400).json({ message: `Unknown platform: ${platform}` });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: promptFn(bot) }],
        response_format: { type: "json_object" },
        max_completion_tokens: 2048,
      });

      const content = JSON.parse(response.choices[0].message.content || "{}");

      // Map platform-specific fields to schema
      const platformContent: any = {
        botId,
        platform: platformKey,
        isLocked: false,
        name: content.name,
        shortDescription: content.shortDescription,
      };

      // Add platform-specific fields
      if (content.longDescription) platformContent.longDescription = content.longDescription;
      if (content.greeting) platformContent.greeting = content.greeting;
      if (content.exampleDialogues) platformContent.exampleDialogues = content.exampleDialogues;
      if (content.personality) platformContent.personality = content.personality;
      if (content.scenario) platformContent.scenario = content.scenario;
      if (content.firstMessage) platformContent.firstMessage = content.firstMessage;
      if (content.characterDescription) platformContent.characterDescription = content.characterDescription;
      if (content.dialogueStyle) platformContent.dialogueStyle = content.dialogueStyle;
      if (content.loreNotes) platformContent.loreNotes = content.loreNotes;
      if (content.characterCard) platformContent.characterCard = content.characterCard;
      if (content.scenarioPrompt) platformContent.scenarioPrompt = content.scenarioPrompt;
      if (content.introduction) platformContent.introduction = content.introduction;
      if (content.appearance) platformContent.appearance = content.appearance;
      if (content.narrativeModel) platformContent.narrativeModel = content.narrativeModel;

      const savedContent = await storage.upsertBotPlatformContent(platformContent);

      res.json(savedContent);
    } catch (error: any) {
      console.error("Generation error:", error);
      res.status(500).json({ message: error.message || "Failed to generate content" });
    }
  });

  // Regenerate all unlocked content for a bot
  app.post("/api/bots/:id/regenerate-all", requireAuth, async (req, res) => {
    try {
      const botId = Number(req.params.id);
      const bot = await storage.getBot(botId);
      if (!bot) return res.status(404).json({ message: "Bot not found" });

      const platforms = ['character_ai', 'janitor_ai', 'novel_ai', 'ai_dungeon', 'crushon_ai'];
      const results = [];

      for (const platform of platforms) {
        const existing = await storage.getBotPlatformContentByPlatform(botId, platform);
        
        // Skip if locked
        if (existing?.isLocked) {
          results.push({ platform, status: 'skipped', reason: 'locked' });
          continue;
        }

        try {
          const promptFn = platformPrompts[platform];
          const response = await openai.chat.completions.create({
            model: "gpt-5.1",
            messages: [{ role: "user", content: promptFn(bot) }],
            response_format: { type: "json_object" },
            max_completion_tokens: 2048,
          });

          const content = JSON.parse(response.choices[0].message.content || "{}");
          
          const platformContent: any = {
            botId,
            platform,
            isLocked: false,
            name: content.name,
            shortDescription: content.shortDescription,
          };
          if (content.longDescription) platformContent.longDescription = content.longDescription;
          if (content.greeting) platformContent.greeting = content.greeting;
          if (content.exampleDialogues) platformContent.exampleDialogues = content.exampleDialogues;
          if (content.personality) platformContent.personality = content.personality;
          if (content.scenario) platformContent.scenario = content.scenario;
          if (content.firstMessage) platformContent.firstMessage = content.firstMessage;
          if (content.characterDescription) platformContent.characterDescription = content.characterDescription;
          if (content.dialogueStyle) platformContent.dialogueStyle = content.dialogueStyle;
          if (content.loreNotes) platformContent.loreNotes = content.loreNotes;
          if (content.characterCard) platformContent.characterCard = content.characterCard;
          if (content.scenarioPrompt) platformContent.scenarioPrompt = content.scenarioPrompt;
          if (content.introduction) platformContent.introduction = content.introduction;
          if (content.appearance) platformContent.appearance = content.appearance;
          if (content.narrativeModel) platformContent.narrativeModel = content.narrativeModel;
          
          const saved = await storage.upsertBotPlatformContent(platformContent);

          results.push({ platform, status: 'success', content: saved });
        } catch (err: any) {
          results.push({ platform, status: 'failed', error: err.message });
        }
      }

      // Regenerate unlocked images
      const images = await storage.getBotImages(botId);
      for (const image of images) {
        if (image.isLocked) continue;

        try {
          const imageResponse = await openai.images.generate({
            model: "gpt-image-1",
            prompt: image.metaPrompt || `${image.type} image for ${bot.name}`,
            size: "1024x1024",
          });

          const imageUrl = imageResponse.data[0].url;
          await storage.updateBotImage(image.id, { imageUrl: imageUrl || "" });
          results.push({ imageId: image.id, status: 'success' });
        } catch (err: any) {
          results.push({ imageId: image.id, status: 'failed', error: err.message });
        }
      }

      res.json({ regenerated: results });
    } catch (error: any) {
      console.error("Regenerate all error:", error);
      res.status(500).json({ message: error.message || "Failed to regenerate" });
    }
  });

  // ============= IMAGE GENERATION =============
  app.post(api.bots.generateImage.path, requireAuth, async (req, res) => {
    try {
      const botId = Number(req.params.id);
      const { type, prompt } = req.body;
      const bot = await storage.getBot(botId);
      if (!bot) return res.status(404).json({ message: "Bot not found" });

      if (!['character', 'background', 'scenario'].includes(type)) {
        return res.status(400).json({ message: "Invalid image type" });
      }

      const imageResponse = await openai.images.generate({
        model: "gpt-image-1",
        prompt: `${type} for "${bot.name}": ${prompt}${bot.nsfwText ? '' : ' (safe for work)'} Style: Digital Art, High Quality`,
        size: "1024x1024",
      });

      const imageUrl = imageResponse.data[0].url;

      // Check if image of this type exists
      const existing = await storage.getBotImagesByType(botId, type);
      
      let savedImage;
      if (existing) {
        savedImage = await storage.updateBotImage(existing.id, {
          imageUrl: imageUrl || "",
          metaPrompt: prompt,
          nsfwImage: bot.nsfwText,
        });
      } else {
        savedImage = await storage.createBotImage({
          botId,
          type,
          imageUrl: imageUrl || "",
          metaPrompt: prompt,
          nsfwImage: bot.nsfwText,
          isLocked: false,
          isBlurred: false,
        });
      }

      res.json(savedImage);
    } catch (error: any) {
      console.error("Image generation error:", error);
      res.status(500).json({ message: error.message || "Failed to generate image" });
    }
  });

  // Toggle image blur
  app.patch("/api/images/:id/blur", requireAuth, async (req, res) => {
    try {
      const { isBlurred } = req.body;
      // Note: In full implementation, would fetch image and update
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update image" });
    }
  });

  // Toggle lock on content or image
  app.patch("/api/platform-content/:id/lock", requireAuth, async (req, res) => {
    try {
      const { isLocked } = req.body;
      // Note: In full implementation, would fetch content and update
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update lock" });
    }
  });

  return httpServer;
}
