"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, CheckCircle2, Clock, Heart } from "lucide-react";
import { type ReactNode } from "react";

import { type Location, type PlanStatus } from "@/types";

interface LocationCardProps {
  loc: Location;
  index: number;
  selected: boolean;
  isSuccess: boolean;
  onClick: () => void;
  planStatus?: PlanStatus | null;
  actionContent?: ReactNode;
  disabled?: boolean;
}

const statusConfig: Record<PlanStatus, { label: string; icon: typeof Clock; bg: string; text: string }> = {
  planned: {
    label: "Planned",
    icon: Clock,
    bg: "bg-amber-500/15 border-amber-500/30",
    text: "text-amber-600 dark:text-amber-400",
  },
  completed: {
    label: "Completed ✓",
    icon: CalendarCheck,
    bg: "bg-emerald-500/15 border-emerald-500/30",
    text: "text-emerald-600 dark:text-emerald-400",
  },
};

export function LocationCard({ loc, index, selected, isSuccess, onClick, planStatus, actionContent, disabled }: LocationCardProps) {
  const status = planStatus ? statusConfig[planStatus] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15 + 0.2 }}
      onClick={disabled ? undefined : onClick}
      className={`glass-panel rounded-[2rem] p-4 relative overflow-hidden group transition-all duration-500 ${
        disabled
          ? "cursor-default opacity-60"
          : selected
            ? "cursor-pointer ring-2 ring-rose-500 scale-[1.02] shadow-2xl shadow-rose-500/20"
            : "cursor-pointer hover:-translate-y-2 hover:shadow-xl"
      }`}
    >
      <div className="relative w-full rounded-[1.5rem] overflow-hidden mb-5 bg-foreground/5 transition-all duration-500 h-56">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {loc.image_url && (
          <img
            src={loc.image_url}
            alt={loc.name}
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out ${
              disabled ? "" : "transform group-hover:scale-110"
            }`}
          />
        )}
        {!disabled && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        )}

        {/* Status Badge */}
        {status && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border backdrop-blur-md ${status.bg} ${status.text}`}
          >
            <status.icon className="w-3.5 h-3.5" />
            {status.label}
          </motion.div>
        )}

        {selected && !disabled && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-4 right-4 w-10 h-10 bg-rose-500 rounded-full flex items-center justify-center text-white shadow-lg"
          >
            <Heart className="w-5 h-5 fill-white" />
          </motion.div>
        )}
      </div>

      <div className="px-2">
        <h3 className={`text-2xl font-semibold mb-2 text-foreground transition-colors ${disabled ? "" : "group-hover:text-rose-600 dark:group-hover:text-rose-400"}`}>
          {loc.name}
        </h3>
        <p className="text-foreground/70 leading-relaxed text-sm transition-all duration-500">
          {loc.description}
        </p>
        {disabled && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
            This date has been completed 🎉
          </p>
        )}
      </div>

      <AnimatePresence>
        {!isSuccess && selected && !disabled && actionContent}

        {selected && !disabled && isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="px-2 py-8 flex flex-col items-center justify-center text-center space-y-3"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
            >
              <CheckCircle2 className="w-12 h-12 text-rose-500" />
            </motion.div>
            <p className="font-semibold text-lg text-foreground">Date Locked In! 💖</p>
            <p className="text-sm text-foreground/70">I&apos;ll make sure everything is perfect.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
