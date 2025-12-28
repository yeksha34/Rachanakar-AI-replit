import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Bot, 
  Globe2, 
  LogOut, 
  Menu,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  if (!user) return null;

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/bots", label: "My Bots", icon: Bot },
    { href: "/worlds", label: "Worlds", icon: Globe2 },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card/50 backdrop-blur-xl border-r border-white/5">
      <div className="p-6 border-b border-white/5">
        <h1 className="text-2xl font-display font-bold gradient-text flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          Rachanakar
        </h1>
        <p className="text-xs text-muted-foreground mt-1 font-mono tracking-wider">META-CONTENT CREATOR</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group font-medium",
                isActive 
                  ? "bg-primary/10 text-primary shadow-[0_0_15px_rgba(139,92,246,0.2)]" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
              onClick={() => setIsMobileOpen(false)}
            >
              <Icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 bg-black/20">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary p-[1px]">
             <div className="w-full h-full rounded-full overflow-hidden bg-black">
               <img src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}`} alt="User" className="w-full h-full object-cover" />
             </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-white font-display">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate font-mono">
              Creator
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-2 border-white/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/50 transition-colors"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 h-screen fixed inset-y-0 left-0 z-50">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between">
        <h1 className="text-xl font-display font-bold gradient-text">Rachanakar</h1>
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 border-r border-white/10 bg-background w-72">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      <main className="flex-1 lg:ml-72 min-h-screen overflow-auto relative">
        {/* Background Gradients */}
        <div className="fixed inset-0 pointer-events-none z-[-1]">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] opacity-30 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px] opacity-20" />
        </div>

        <div className="p-6 lg:p-10 pt-20 lg:pt-10 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
