import { Button } from "@/components/ui/button";
import { Sparkles, Zap, BrainCircuit, Globe } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  return (
    <div className="min-h-screen w-full bg-background flex flex-col relative overflow-hidden">
      {/* Dynamic background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-float opacity-40" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[120px] animate-float opacity-30" style={{ animationDelay: '3s' }} />
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 relative z-10">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-mono text-muted-foreground tracking-wider uppercase">Beta Access Live</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight">
              Craft Sentient <br/>
              <span className="gradient-text">Entities</span>
            </h1>
            
            <p className="text-xl text-muted-foreground font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
              Rachanakar (रचनाकार) is your meta-studio for AI roleplay content. 
              Design complex characters, build immersive worlds, and generate platform-ready configs in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 justify-center lg:justify-start">
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg rounded-xl bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40"
                onClick={() => window.location.href = "/api/login"}
              >
                <Zap className="mr-2 h-5 w-5" />
                Login with Replit
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10">
              {[
                { label: "Multi-Platform", value: "5+", icon: Globe },
                { label: "AI Models", value: "GPT-4o", icon: BrainCircuit },
                { label: "Content Gen", value: "Instant", icon: Sparkles },
              ].map((stat, i) => (
                <div key={i} className="text-center lg:text-left">
                  <stat.icon className="w-6 h-6 text-secondary mb-2 mx-auto lg:mx-0" />
                  <p className="text-2xl font-bold font-mono">{stat.value}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            {/* Abstract 3D-ish card visual */}
            <div className="relative w-full aspect-square max-w-md mx-auto">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-3xl blur-2xl transform rotate-6" />
              <div className="relative h-full bg-card/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <BotIcon />
                    </div>
                    <div>
                      <div className="h-4 w-32 bg-white/10 rounded animate-pulse mb-2" />
                      <div className="h-3 w-20 bg-white/5 rounded animate-pulse" />
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-mono">
                    DRAFT
                  </div>
                </div>
                
                <div className="space-y-3 flex-1">
                  <div className="h-4 w-full bg-white/5 rounded" />
                  <div className="h-4 w-[90%] bg-white/5 rounded" />
                  <div className="h-4 w-[95%] bg-white/5 rounded" />
                  <div className="h-32 w-full bg-black/30 rounded-xl mt-4 border border-white/5 p-4">
                     <div className="flex gap-2 mb-2">
                       <span className="w-2 h-2 rounded-full bg-red-500/50" />
                       <span className="w-2 h-2 rounded-full bg-yellow-500/50" />
                       <span className="w-2 h-2 rounded-full bg-green-500/50" />
                     </div>
                     <div className="space-y-2 font-mono text-xs text-green-400/70">
                       <p>{`> Initializing identity matrix...`}</p>
                       <p>{`> Generating backstory...`}</p>
                       <p>{`> Compiling traits... Done.`}</p>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}

function BotIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
      <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/>
      <path d="M4 11v5a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5v-5"/>
      <path d="M8 8v1"/>
      <path d="M16 8v1"/>
      <rect x="8" y="11" width="8" height="4" rx="1"/>
    </svg>
  );
}
