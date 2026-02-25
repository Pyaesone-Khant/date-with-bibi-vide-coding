"use client";

import { Button } from "@mantine/core";
import { CalendarCheck, Camera, Images } from "lucide-react";

interface CompletedDateCardProps {
  locationName: string;
  locationImageUrl?: string | null;
  plannedDate: string;
  memoriesCount: number;
  onAddMemory: () => void;
}

export function CompletedDateCard({
  locationName,
  locationImageUrl,
  plannedDate,
  memoriesCount,
  onAddMemory,
}: CompletedDateCardProps) {
  const date = new Date(plannedDate).toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="glass-panel rounded-2xl overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
      {/* Image */}
      <div className="relative w-full h-36 overflow-hidden bg-rose-50 dark:bg-rose-950/20">
        {locationImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={locationImageUrl}
            alt={locationName}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Camera className="w-8 h-8 text-rose-200 dark:text-rose-800" />
          </div>
        )}

        {/* Completed badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border backdrop-blur-md bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
          <CalendarCheck className="w-3.5 h-3.5" />
          Completed
        </div>

        {/* Memories count badge */}
        {memoriesCount > 0 && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-black/40 text-white border border-white/10">
            <Images className="w-3 h-3" />
            {memoriesCount}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-foreground truncate">{locationName}</p>
          <p className="text-xs text-foreground/50 mt-0.5">{date}</p>
        </div>

        <Button
          size="xs"
          radius="xl"
          onClick={onAddMemory}
          leftSection={<Camera className="w-3 h-3" />}
          className="!bg-rose-600 hover:!bg-rose-700 !text-white shrink-0 shadow-sm shadow-rose-500/20 transition-colors"
        >
          Add Memory
        </Button>
      </div>
    </div>
  );
}
