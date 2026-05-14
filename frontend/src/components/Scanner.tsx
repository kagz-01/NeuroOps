"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Scanner({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl z-20">
      {/* Scanning Line */}
      <motion.div 
        initial={{ top: "-10%" }}
        animate={{ top: "110%" }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 right-0 h-[2px] bg-primary/40 shadow-[0_0_15px_rgba(0,242,255,0.8)] z-30"
      />
      
      {/* Overlay Pulse */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.05, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute inset-0 bg-primary/10"
      />

      {/* Grid Pattern overlay for tech feel */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,242,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,242,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px]" />
    </div>
  );
}
