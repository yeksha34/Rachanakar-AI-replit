import { useBot, useUpdateBot, useGenerateContent, useGenerateImage } from "@/hooks/use-bots";
import { useWorlds } from "@/hooks/use-worlds";
import { useRoute } from "wouter";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBotSchema, type InsertBot, type Bot } from "@shared/schema";
import { 
  Save, ArrowLeft, Loader2, Sparkles, Image as ImageIcon, 
  Settings, Layers, Globe, Wand2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

export default function BotEditor() {
  const [, params] = useRoute("/bots/:id");
  const id = parseInt(params?.id || "0");
  const { data: bot, isLoading } = useBot(id);
  const { mutate: updateBot, isPending: isSaving } = useUpdateBot();

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!bot) return <div className="text-center py-20">Bot not found</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 z-40 bg-background/80 backdrop-blur-md py-4 border-b border-white/5 -mx-6 px-6 lg:-mx-10 lg:px-10">
        <div className="flex items-center gap-4">
          <Link href="/bots">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold font-display">{bot.name}</h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <span className="uppercase">{bot.status}</span>
              <span>•</span>
              <span>v1.0</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Status indicator */}
          <span className="text-xs text-muted-foreground hidden sm:inline-block">
             {isSaving ? "Saving..." : "Changes saved locally"}
          </span>
        </div>
      </div>

      <EditorTabs bot={bot} onSave={updateBot} isSaving={isSaving} />
    </div>
  );
}

function EditorTabs({ bot, onSave, isSaving }: { bot: any, onSave: any, isSaving: boolean }) {
  const form = useForm<InsertBot>({
    resolver: zodResolver(insertBotSchema),
    defaultValues: {
      name: bot.name,
      description: bot.description || "",
      language: bot.language || "en",
      nsfwText: bot.nsfwText || false,
      worldId: bot.worldId,
      tags: bot.tags || [],
      status: bot.status || "draft",
    }
  });

  // Auto-save logic could go here, but manual for now
  const onSubmit = (data: InsertBot) => {
    onSave({ id: bot.id, ...data });
  };

  return (
    <Tabs defaultValue="identity" className="w-full">
      <div className="flex items-center justify-between mb-6">
        <TabsList className="bg-black/20 border border-white/10 p-1">
          <TabsTrigger value="identity" className="gap-2"><Settings className="w-4 h-4" /> Identity</TabsTrigger>
          <TabsTrigger value="platform" className="gap-2"><Layers className="w-4 h-4" /> Platform Content</TabsTrigger>
          <TabsTrigger value="images" className="gap-2"><ImageIcon className="w-4 h-4" /> Visuals</TabsTrigger>
        </TabsList>
        <Button onClick={form.handleSubmit(onSubmit)} disabled={isSaving} className="gap-2 shadow-lg shadow-primary/20">
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </Button>
      </div>

      <TabsContent value="identity" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Form {...form}>
              <form className="space-y-6">
                 <div className="glass-card p-6 rounded-xl space-y-4">
                    <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                       <Sparkles className="w-4 h-4 text-primary" /> Core Identity
                    </h3>
                    
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl><Input {...field} className="bg-black/20" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl><Textarea {...field} className="bg-black/20 min-h-[120px]" value={field.value || ""} /></FormControl>
                          <FormDescription>A comprehensive summary of who this character is.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 </div>

                 <div className="glass-card p-6 rounded-xl space-y-4">
                    <h3 className="font-display font-bold text-lg mb-4">Configuration</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="language"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Language</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value || "en"}>
                              <FormControl>
                                <SelectTrigger className="bg-black/20">
                                  <SelectValue placeholder="Select language" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="en">English</SelectItem>
                                <SelectItem value="hi">Hindi (हिंदी)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="worldId"
                        render={({ field }) => (
                          <FormItem>
                             <FormLabel>World</FormLabel>
                             <WorldSelector value={field.value} onChange={field.onChange} />
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="nsfwText"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/10 bg-black/20 p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">NSFW Content</FormLabel>
                            <FormDescription>
                              Allow generation of mature themes.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value || false}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                 </div>
              </form>
            </Form>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6 rounded-xl">
               <h3 className="font-display font-bold text-lg mb-4">Tips</h3>
               <ul className="text-sm text-muted-foreground space-y-2 list-disc pl-4">
                 <li>Be specific about personality traits.</li>
                 <li>Mention speech patterns (e.g., "speaks in riddles").</li>
                 <li>Define their relationship to the user.</li>
               </ul>
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="platform" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
         <PlatformContentGrid botId={bot.id} existingContent={bot.platformContent} />
      </TabsContent>

      <TabsContent value="images" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
         <ImageGenerators botId={bot.id} existingImages={bot.images} />
      </TabsContent>
    </Tabs>
  );
}

function WorldSelector({ value, onChange }: { value: number | null | undefined, onChange: (val: any) => void }) {
  const { data: worlds } = useWorlds();
  return (
    <Select onValueChange={(val) => onChange(parseInt(val))} value={value?.toString()}>
      <FormControl>
        <SelectTrigger className="bg-black/20">
          <SelectValue placeholder="Select a world" />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        {worlds?.map((w) => (
          <SelectItem key={w.id} value={w.id.toString()}>{w.name}</SelectItem>
        ))}
        {(!worlds || worlds.length === 0) && <SelectItem value="none" disabled>No worlds created</SelectItem>}
      </SelectContent>
    </Select>
  );
}

function PlatformContentGrid({ botId, existingContent }: { botId: number, existingContent: any[] }) {
  const platforms = [
    { id: 'character_ai', name: 'Character.AI', icon: Globe },
    { id: 'janitor_ai', name: 'Janitor.AI', icon: Layers },
    { id: 'novel_ai', name: 'Novel.AI', icon: Wand2 },
    { id: 'ai_dungeon', name: 'AI Dungeon', icon: Layers },
  ];

  const { mutate: generate, isPending } = useGenerateContent();

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {platforms.map(p => {
        const content = existingContent?.find(c => c.platform === p.id);
        const isLoading = isPending; // Simplification: global loading for now

        return (
          <div key={p.id} className="glass-card rounded-xl overflow-hidden flex flex-col h-[400px]">
            <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold">
                <p.icon className="w-4 h-4 text-primary" />
                {p.name}
              </div>
              <Button 
                size="sm" 
                variant="secondary" 
                onClick={() => generate({ botId, platform: p.id })}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : <Sparkles className="w-3 h-3 mr-2" />}
                Generate
              </Button>
            </div>
            <div className="flex-1 p-4 bg-black/20">
              <Textarea 
                className="w-full h-full bg-transparent border-none resize-none font-mono text-sm focus-visible:ring-0"
                placeholder={`Click generate to create ${p.name} configuration...`}
                value={content ? JSON.stringify(content.content, null, 2) : ""}
                readOnly
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ImageGenerators({ botId, existingImages }: { botId: number, existingImages: any[] }) {
  const types = ['character', 'background', 'scenario'] as const;
  const { mutate: generate, isPending } = useGenerateImage();
  const [prompts, setPrompts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-12">
      {types.map((type) => {
        const images = existingImages?.filter(img => img.type === type) || [];
        const latestImage = images[images.length - 1];

        return (
          <div key={type} className="glass-card p-6 rounded-xl">
             <div className="flex flex-col md:flex-row gap-8">
               {/* Preview Area */}
               <div className="w-full md:w-1/3 aspect-square bg-black/40 rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden relative">
                 {latestImage ? (
                   <img src={latestImage.imageUrl} alt={type} className="w-full h-full object-cover" />
                 ) : (
                   <div className="text-center text-muted-foreground p-4">
                     <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                     <p>No {type} image</p>
                   </div>
                 )}
                 {isPending && (
                   <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                   </div>
                 )}
               </div>

               {/* Controls */}
               <div className="flex-1 space-y-4">
                 <h3 className="text-xl font-display font-bold capitalize">{type} Generation</h3>
                 <div className="space-y-2">
                   <FormLabel>Meta Prompt</FormLabel>
                   <Textarea 
                     placeholder={`Describe the ${type} visual style...`} 
                     className="bg-black/20 min-h-[100px]"
                     value={prompts[type] || ""}
                     onChange={(e) => setPrompts(prev => ({ ...prev, [type]: e.target.value }))}
                   />
                   <p className="text-xs text-muted-foreground">Detailed descriptions yield better results.</p>
                 </div>
                 <Button 
                   className="w-full md:w-auto"
                   onClick={() => generate({ botId, type, prompt: prompts[type] || "A high quality image" })}
                   disabled={isPending}
                 >
                   <Sparkles className="w-4 h-4 mr-2" />
                   Generate {type}
                 </Button>

                 {/* History (Mini) */}
                 {images.length > 0 && (
                   <div className="pt-4 mt-4 border-t border-white/10">
                     <p className="text-xs font-bold mb-2 uppercase tracking-wider text-muted-foreground">History</p>
                     <div className="flex gap-2 overflow-x-auto pb-2">
                       {images.map(img => (
                         <div key={img.id} className="w-16 h-16 rounded bg-black/40 shrink-0 border border-white/10 overflow-hidden cursor-pointer hover:border-primary">
                            <img src={img.imageUrl} alt="History" className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity" />
                         </div>
                       ))}
                     </div>
                   </div>
                 )}
               </div>
             </div>
          </div>
        );
      })}
    </div>
  );
}
