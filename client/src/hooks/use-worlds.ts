import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertWorld, type World } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useWorlds() {
  return useQuery({
    queryKey: [api.worlds.list.path],
    queryFn: async () => {
      const res = await fetch(api.worlds.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch worlds");
      return api.worlds.list.responses[200].parse(await res.json());
    },
  });
}

export function useWorld(id: number) {
  return useQuery({
    queryKey: [api.worlds.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.worlds.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch world");
      return api.worlds.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateWorld() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertWorld) => {
      const res = await fetch(api.worlds.create.path, {
        method: api.worlds.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create world");
      return api.worlds.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.worlds.list.path] });
      toast({ title: "World Created", description: "A new realm has been forged." });
    },
    onError: (error) => {
      toast({ 
        title: "Creation Failed", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  });
}

export function useDeleteWorld() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.worlds.delete.path, { id });
      const res = await fetch(url, { 
        method: api.worlds.delete.method,
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to delete world");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.worlds.list.path] });
      toast({ title: "World Deleted", description: "The realm has faded into the void." });
    },
  });
}
