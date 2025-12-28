import { useAuth } from "@/hooks/use-auth";
import { useBots } from "@/hooks/use-bots";
import { useWorlds } from "@/hooks/use-worlds";
import { Link } from "wouter";
import { Plus, Bot, Globe2, ArrowRight, Activity, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: bots, isLoading: botsLoading } = useBots();
  const { data: worlds, isLoading: worldsLoading } = useWorlds();

  // Stats
  const totalBots = bots?.length || 0;
  const draftBots = bots?.filter(b => b.status === 'draft').length || 0;
  const totalWorlds = worlds?.length || 0;

  const recentBots = bots?.slice(0, 3) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold">Welcome back, {user?.firstName}</h2>
          <p className="text-muted-foreground mt-1">Your creative studio is ready.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/worlds">
            <Button variant="outline" className="gap-2">
              <Globe2 className="w-4 h-4" />
              New World
            </Button>
          </Link>
          <Link href="/bots">
            <Button className="gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              New Bot
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard 
          title="Total Bots" 
          value={botsLoading ? "..." : totalBots} 
          icon={Bot} 
          trend="Entities active" 
        />
        <StatsCard 
          title="Drafts" 
          value={botsLoading ? "..." : draftBots} 
          icon={Clock} 
          trend="In progress" 
        />
        <StatsCard 
          title="Worlds" 
          value={worldsLoading ? "..." : totalWorlds} 
          icon={Globe2} 
          trend="Realms created" 
        />
      </div>

      {/* Main Content Area */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Recent Bots */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-display font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Recent Activity
            </h3>
            <Link href="/bots" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-4">
            {botsLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
            ) : recentBots.length > 0 ? (
              recentBots.map((bot) => (
                <div key={bot.id} className="group glass-card rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-white/5 cursor-pointer">
                  <div className="w-16 h-16 rounded-lg bg-black/40 flex items-center justify-center border border-white/5 overflow-hidden">
                    {/* Placeholder or Bot Image if available */}
                    <Bot className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold truncate text-lg">{bot.name}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        bot.status === 'finalized' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      }`}>
                        {bot.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{bot.description || "No description provided."}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground font-mono">
                      <span>Updated {formatDistanceToNow(new Date(bot.updatedAt || new Date()), { addSuffix: true })}</span>
                      <span>{bot.language === 'hi' ? 'Hindi (hi)' : 'English (en)'}</span>
                    </div>
                  </div>
                  <Link href={`/bots/${bot.id}`}>
                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border border-dashed border-white/10 rounded-xl bg-black/20">
                <p className="text-muted-foreground">No bots created yet.</p>
                <Link href="/bots">
                  <Button variant="link" className="mt-2 text-primary">Create your first bot</Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions / Worlds Sidebar */}
        <div className="space-y-6">
          <h3 className="text-xl font-display font-bold">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-4">
             <ActionCard 
               title="Create World" 
               desc="Design a new setting for your characters" 
               icon={Globe2} 
               href="/worlds"
               color="text-blue-400"
               bgColor="bg-blue-400/10"
             />
             <ActionCard 
               title="Draft Character" 
               desc="Start a new personality from scratch" 
               icon={Bot} 
               href="/bots"
               color="text-purple-400"
               bgColor="bg-purple-400/10"
             />
          </div>

          <div className="pt-6 border-t border-white/10">
            <h3 className="text-lg font-display font-bold mb-4">Your Worlds</h3>
            <div className="space-y-3">
              {worldsLoading ? (
                 <Skeleton className="h-10 w-full" />
              ) : worlds?.slice(0, 5).map(world => (
                <div key={world.id} className="flex items-center justify-between p-3 rounded-lg bg-card border border-white/5 hover:border-white/20 transition-colors">
                  <span className="font-medium truncate">{world.name}</span>
                  <Link href={`/worlds/${world.id}`}>
                    <ArrowRight className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer" />
                  </Link>
                </div>
              ))}
              {(!worlds || worlds.length === 0) && (
                <p className="text-sm text-muted-foreground">No worlds yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, trend }: any) {
  return (
    <Card className="glass-card border-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{trend}</p>
      </CardContent>
    </Card>
  );
}

function ActionCard({ title, desc, icon: Icon, href, color, bgColor }: any) {
  return (
    <Link href={href} className="block group">
      <div className="p-4 rounded-xl bg-card border border-white/5 hover:border-primary/50 transition-all hover:bg-white/5 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-lg ${bgColor} flex items-center justify-center shrink-0`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
        <div>
          <h4 className="font-bold group-hover:text-primary transition-colors">{title}</h4>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
    </Link>
  );
}
