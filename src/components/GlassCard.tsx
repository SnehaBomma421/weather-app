"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";

interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  className?: string;
  animateHover?: boolean;
}

export default function GlassCard({
  children,
  className = "",
  animateHover = false,
  ...props
}: GlassCardProps) {
  const hoverStyles = animateHover
    ? {
        whileHover: { y: -4, scale: 1.01, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.15), 0 8px 10px -6px rgb(0 0 0 / 0.15)" },
        transition: { type: "spring" as const, stiffness: 300, damping: 20 },
      }
    : {};

  return (
    <motion.div
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/30 p-6 shadow-lg backdrop-blur-xl transition-all duration-300 hover:border-white/20 ${className}`}
      {...hoverStyles}
      {...props}
    >
      {/* Dynamic ambient card glow reflection */}
      <div className="absolute -inset-px -z-10 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      {children}
    </motion.div>
  );
}
