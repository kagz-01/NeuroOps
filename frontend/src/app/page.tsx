"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  Brain, 
  Activity, 
  Terminal, 
  Zap, 
  Settings,
  Cpu,
  Lock,
  ChevronRight,
  Loader2
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNeuroBrain, ReasoningEvent } from "@/hooks/useNeuroBrain";
import { cn } from "@/lib/utils";
import { Scanner } from "@/components/Scanner";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState("");
  const { messages, isProcessing, sendQuery } = useNeuroBrain();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendQuery(input);
      setInput("");
    }
  };

  if (!mounted) return null;

  return (
    <main className="flex h-screen w-full bg-[#050505] text-white overflow-hidden font-sans">
      {/* Sidebar */}
      <nav className="w-20 lg:w-64 glass border-r border-white/5 flex flex-col items-center lg:items-start p-4 gap-8 z-10">
        <div className="flex items-center gap-3 px-2 py-4">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Brain className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-bold hidden lg:block tracking-tighter">NEURO<span className="text-primary">OPS</span></h1>
        </div>

        <div className="flex flex-col w-full gap-2">
          <NavItem icon={<Shield className="w-5 h-5" />} label="Security" active />
          <NavItem icon={<Activity className="w-5 h-5" />} label="Log Intel" />
          <NavItem icon={<Cpu className="w-5 h-5" />} label="Agent Node" />
          <NavItem icon={<Lock className="w-5 h-5" />} label="Vault" />
        </div>

        <div className="mt-auto flex flex-col w-full gap-2">
          <NavItem icon={<Settings className="w-5 h-5" />} label="Settings" />
        </div>
      </nav>

      {/* Main Content Area */}
      <section className="flex-1 flex flex-col p-6 gap-6 relative">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -z-10" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-secondary/5 blur-[100px] rounded-full -z-10" />

        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Threats Blocked" value="1,284" change="+12%" icon={<Shield className="text-primary" />} />
          <StatCard title="System Health" value="99.9%" change="Stable" icon={<Activity className="text-green-400" />} />
          <StatCard title="Active Agents" value="6" change="Online" icon={<Zap className="text-yellow-400" />} />
        </div>

        {/* Reasoning Stream Container */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">
          {/* Live Brain Feed */}
          <div className="flex-[2] glass-card p-6 flex flex-col gap-4 relative overflow-hidden group">
            <Scanner active={isProcessing} />
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 relative z-30">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", isProcessing ? "bg-primary animate-pulse" : "bg-white/20")} />
                <h2 className="text-xs font-semibold uppercase tracking-widest text-white/60">Brain Reasoning Stream</h2>
              </div>
              <div className="flex gap-2">
                <div className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-bold text-white/40">ENC: AES-256</div>
                <Terminal className="w-4 h-4 text-white/30" />
              </div>
            </div>
            
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar scroll-smooth"
            >
              <AnimatePresence initial={false}>
                {messages.length === 0 && !isProcessing && (
                  <div className="h-full flex flex-col items-center justify-center text-white/20 gap-4">
                    <Brain className="w-12 h-12 opacity-10" />
                    <p className="text-sm font-medium">Awaiting neural input...</p>
                  </div>
                )}
                
                {messages.map((msg, i) => (
                  <ReasoningItem key={i} event={msg} />
                ))}

                {isProcessing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-primary/50 text-xs font-mono"
                  >
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Neural nodes cycling...</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick Chat / Control */}
          <div className="flex-1 lg:max-w-md glass-card p-6 flex flex-col gap-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-white/60 border-b border-white/5 pb-4">Neuro Terminal</h2>
            <div className="flex-1 bg-black/40 rounded-lg p-4 font-mono text-[11px] leading-relaxed overflow-y-auto custom-scrollbar">
              <p className="text-primary/60 font-bold mb-2">NEURO-OS v1.0.4-LTS</p>
              <p className="text-white/40 mb-1">Last login: {new Date().toLocaleTimeString()}</p>
              <p className="text-white/80 mb-4">Neural link established. Ready for instructions.</p>
              
              <div className="space-y-1">
                {messages.filter(m => m.type === 'step_complete').map((m, i) => (
                  <p key={i} className="text-green-400/80 flex items-center gap-2">
                    <ChevronRight className="w-3 h-3" />
                    NODE COMPLETED: {m.node}
                  </p>
                ))}
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="relative group">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isProcessing ? "Brain is busy..." : "Issue command to the agents..."}
                disabled={isProcessing}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 pr-12 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all text-sm placeholder:text-white/20"
              />
              <button 
                type="submit"
                disabled={isProcessing}
                className="absolute right-2 top-2 p-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg text-primary transition-colors disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-3 p-3.5 rounded-xl cursor-pointer transition-all group",
      active 
        ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,242,255,0.05)]" 
        : "text-white/40 hover:text-white hover:bg-white/5"
    )}>
      <div className={cn("transition-transform group-hover:scale-110", active && "scale-110")}>
        {icon}
      </div>
      <span className="font-semibold text-sm hidden lg:block tracking-tight">{label}</span>
    </div>
  );
}

function StatCard({ title, value, change, icon }: { title: string, value: string, change: string, icon: React.ReactNode }) {
  return (
    <div className="glass-card p-6 flex items-center justify-between group">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mb-2">{title}</p>
        <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
        <p className={cn("text-[10px] font-bold mt-1.5 flex items-center gap-1", 
          change.includes('+') ? 'text-green-400' : 'text-white/30'
        )}>
          {change.includes('+') && <Zap className="w-2.5 h-2.5" />}
          {change}
        </p>
      </div>
      <div className="p-4 bg-white/5 rounded-2xl group-hover:bg-primary/5 transition-colors">
        {icon}
      </div>
    </div>
  );
}

function ReasoningItem({ event }: { event: ReasoningEvent }) {
  if (event.type === 'token') return null; // We handle tokens differently if needed

  const types = {
    status: { label: 'System', color: 'border-white/10 bg-white/5 text-white/60' },
    step_complete: { label: 'Node', color: 'border-blue-500/20 bg-blue-500/5 text-blue-400' },
    final_response: { label: event.agent || 'Brain', color: 'border-primary/20 bg-primary/5 text-primary' },
    error: { label: 'Critical', color: 'border-red-500/20 bg-red-500/5 text-red-400' }
  };

  const config = types[event.type as keyof typeof types] || types.status;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("p-4 rounded-xl border flex flex-col gap-2 transition-all", config.color)}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{config.label}</span>
        <span className="text-[10px] opacity-30 font-mono">{new Date().toLocaleTimeString()}</span>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">
        {event.content || (event.node ? `Finalizing logic in ${event.node}...` : '')}
      </p>
    </motion.div>
  );
}
