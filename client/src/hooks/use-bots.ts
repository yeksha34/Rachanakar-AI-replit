import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertBot, type Bot } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useBots() {
  return useQuery({
    queryKey: [api.bots.list.path],
    queryFn: async () => {
      const res = await fetch(api.bots.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch bots");
      return api.bots.list.responses[200].parse(await res.json());
    },
  });
}

export function useBot(id: number) {
  return useQuery({
    queryKey: [api.bots.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.bots.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch bot");
      return api.bots.get.responses[200].parse(await res.json());
    },
    enabled: !!id && !isNaN(id),
  });
}

export function useCreateBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertBot) => {
      const res = await fetch(api.bots.create.path, {
        method: api.bots.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create bot");
      return api.bots.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({ title: "Bot Created", description: "A new entity has been summoned." });
    },
  });
}

export function useUpdateBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertBot>) => {
      const url = buildUrl(api.bots.update.path, { id });
      const res = await fetch(url, {
        method: api.bots.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update bot");
      return api.bots.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.bots.get.path, data.id] });
      toast({ title: "Bot Updated", description: "Entity configuration saved." });
    },
  });
}

export function useDeleteBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.delete.path, { id });
      const res = await fetch(url, { 
        method: api.bots.delete.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete bot");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({ title: "Bot Deleted", description: "Entity has been erased from existence." });
    },
  });
}

export function useGenerateContent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ botId, platform }: { botId: number, platform: string }) => {
      const url = buildUrl(api.bots.generateContent.path, { id: botId });
      const res = await fetch(url, {
        method: api.bots.generateContent.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate content");
      return api.bots.generateContent.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.bots.get.path, variables.botId] });
      toast({ title: "Content Generated", description: "AI has crafted new lore." });
    },
  });
}

export function useGenerateImage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ botId, type, prompt }: { botId: number, type: 'character' | 'background' | 'scenario', prompt: string }) => {
      const url = buildUrl(api.bots.generateImage.path, { id: botId });
      const res = await fetch(url, {
        method: api.bots.generateImage.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, prompt }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate image");
      return api.bots.generateImage.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.bots.get.path, variables.botId] });
      toast({ title: "Image Generated", description: "Visuals have been rendered." });
    },
  });
}
