import { useBots, useCreateBot } from "@/hooks/use-bots";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBotSchema, type InsertBot } from "@shared/schema";
import { Link } from "wouter";
import { 
  Plus, Search, Filter, Loader2, Bot as BotIcon, 
  MoreVertical, Trash2, Edit
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { format } from "date-fns";

export default function BotsList() {
  const { data: bots, isLoading } = useBots();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredBots = bots?.filter(bot => 
    bot.name.toLowerCase().includes(search.toLowerCase()) || 
    bot.tags?.some(tag => tag?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold">My Bots</h2>
          <p className="text-muted-foreground">Manage your AI personas and characters</p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search bots..." 
              className="pl-9 bg-black/20 border-white/10" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-4 h-4" />
          </Button>
          <CreateBotDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Create New Card */}
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="group flex flex-col items-center justify-center p-8 rounded-xl border border-dashed border-white/10 bg-white/5 hover:bg-primary/5 hover:border-primary/30 transition-all h-[280px]"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-bold text-lg group-hover:text-primary transition-colors">Create New Bot</h3>
            <p className="text-sm text-muted-foreground text-center mt-2 px-4">Start crafting a new persona from scratch</p>
          </button>

          {/* Bot Cards */}
          {filteredBots?.map((bot) => (
            <BotCard key={bot.id} bot={bot} />
          ))}
        </div>
      )}
    </div>
  );
}

function BotCard({ bot }: { bot: any }) {
  return (
    <div className="group relative flex flex-col bg-card border border-white/5 hover:border-primary/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 h-[280px]">
      {/* Header/Banner Area */}
      <div className="h-24 bg-gradient-to-br from-gray-900 to-black relative">
        <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)]" />
        <div className="absolute top-3 right-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white hover:bg-white/10">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Link href={`/bots/${bot.id}`}>
                <DropdownMenuItem>
                  <Edit className="w-4 h-4 mr-2" /> Edit
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem className="text-red-500 focus:text-red-500">
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Avatar */}
      <div className="absolute top-12 left-6">
        <div className="w-20 h-20 rounded-xl bg-background border-4 border-card shadow-xl flex items-center justify-center overflow-hidden">
           <BotIcon className="w-10 h-10 text-muted-foreground" />
           {/* If image exists, render it here */}
        </div>
      </div>

      {/* Content */}
      <div className="pt-12 p-6 flex-1 flex flex-col">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg truncate" title={bot.name}>{bot.name}</h3>
            {bot.nsfwText && (
               <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/20">18+</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 h-10">
            {bot.description || "No description provided yet."}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground font-mono pt-4 border-t border-white/5">
          <span>{format(new Date(bot.updatedAt), 'MMM d, yyyy')}</span>
          <span className="uppercase">{bot.language}</span>
        </div>
      </div>
      
      {/* Hover Overlay Link */}
      <Link href={`/bots/${bot.id}`} className="absolute inset-0 z-10" />
    </div>
  );
}

function CreateBotDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateBot();
  const form = useForm<InsertBot>({
    resolver: zodResolver(insertBotSchema),
    defaultValues: {
      name: "",
      description: "",
      language: "en",
      status: "draft",
      nsfwText: false,
    }
  });

  const onSubmit = (data: InsertBot) => {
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
        <Button className="hidden md:flex gap-2 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Create Bot
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Summon New Entity</DialogTitle>
          <DialogDescription>
            Begin by giving your bot a name. You can configure details later.
          </DialogDescription>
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
                    <Input placeholder="e.g. Seraphina, The Void Walker" {...field} />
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
                  <FormLabel>Brief Description</FormLabel>
                  <FormControl>
                    <Input placeholder="A short tagline..." {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Create Bot
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
