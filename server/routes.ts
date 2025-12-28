import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth & Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Authenticated Middleware for API routes
  const requireAuth = isAuthenticated;

  // Worlds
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

  // Bots
  app.get(api.bots.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const bots = await storage.getBots(userId);
    res.json(bots);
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

  // AI Generation
  app.post(api.bots.generateContent.path, requireAuth, async (req, res) => {
    try {
      const botId = Number(req.params.id);
      const { platform } = req.body;
      const bot = await storage.getBot(botId);
      if (!bot) return res.status(404).json({ message: "Bot not found" });

      // Build Prompt based on platform and bot details
      const prompt = `Generate content for a roleplay character for the platform "${platform}".
      
      Character Name: ${bot.name}
      Description: ${bot.description}
      Tags: ${bot.tags?.join(", ")}
      Language: ${bot.language === 'hi' ? 'Hindi' : 'English'}
      NSFW Allowed: ${bot.nsfwText}

      Format the output as a JSON object containing the specific fields required by ${platform}.
      Example fields for Character.AI: Name, ShortDescription, LongDescription, Greeting.
      Example fields for Janitor.AI: Name, Personality, Scenario, FirstMessage.
      
      Only return the JSON.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = JSON.parse(response.choices[0].message.content || "{}");

      const savedContent = await storage.upsertBotPlatformContent({
        botId,
        platform,
        content,
      });

      res.json(savedContent);
    } catch (error) {
      console.error("Generation error:", error);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  app.post(api.bots.generateImage.path, requireAuth, async (req, res) => {
    try {
      const botId = Number(req.params.id);
      const { type, prompt } = req.body;
      const bot = await storage.getBot(botId);
      if (!bot) return res.status(404).json({ message: "Bot not found" });

      const imageResponse = await openai.images.generate({
        model: "gpt-image-1",
        prompt: `Character/Scene for ${bot.name}: ${prompt}. Style: Digital Art.`,
        size: "1024x1024",
      });

      const imageUrl = imageResponse.data[0].url;

      const savedImage = await storage.createBotImage({
        botId,
        type,
        imageUrl: imageUrl || "",
        prompt,
        metaPrompt: prompt,
        nsfw: bot.nsfwText || false,
        isLocked: false,
      });

      res.json(savedImage);
    } catch (error) {
      console.error("Image generation error:", error);
      res.status(500).json({ message: "Failed to generate image" });
    }
  });

  return httpServer;
}
