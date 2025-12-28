import { useWorlds, useCreateWorld, useDeleteWorld } from "@/hooks/use-worlds";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWorldSchema, type InsertWorld } from "@shared/schema";
import { Link } from "wouter";
import { Plus, Globe2, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useState } from "react";

export default function WorldsList() {
  const { data: worlds, isLoading } = useWorlds();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-bold">Worlds</h2>
          <p className="text-muted-foreground">Universes for your characters to inhabit</p>
        </div>
        <CreateWorldDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto col-span-full" />
        ) : worlds?.map((world) => (
          <WorldCard key={world.id} world={world} />
        ))}
        {(!worlds || worlds.length === 0) && !isLoading && (
          <div className="col-span-full text-center py-20 bg-black/20 rounded-xl border border-dashed border-white/10">
            <Globe2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No worlds created yet. Forge your first realm.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function WorldCard({ world }: { world: any }) {
  const { mutate: deleteWorld } = useDeleteWorld();

  return (
    <div className="glass-card p-6 rounded-xl flex flex-col hover:border-primary/40 transition-colors group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
          <Globe2 className="w-6 h-6 text-blue-400" />
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="opacity-0 group-hover:opacity-100 hover:text-red-400 hover:bg-red-400/10"
          onClick={() => deleteWorld(world.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <h3 className="font-bold text-lg mb-2">{world.name}</h3>
      <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
        {world.description || "No description provided."}
      </p>

      <div className="flex items-center text-xs text-muted-foreground font-mono">
        <span>ID: {world.id}</span>
      </div>
    </div>
  );
}

function CreateWorldDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateWorld();
  const form = useForm<InsertWorld>({
    resolver: zodResolver(insertWorldSchema),
    defaultValues: {
      name: "",
      description: "",
    }
  });

  const onSubmit = (data: InsertWorld) => {
    mutate(data, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-primary">
          <Plus className="w-4 h-4" /> Create World
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Forge New World</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Cyberpunk Neo-Tokyo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lore / Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Describe the atmosphere, laws of physics, etc..." {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Create
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
