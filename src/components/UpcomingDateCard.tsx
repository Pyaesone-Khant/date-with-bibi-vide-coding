"use client";

import { type DatePlan } from "@/types";
import { Button } from "@mantine/core";
import { CalendarCheck } from "lucide-react";
import { useState } from "react";

interface UpcomingDateCardProps {
  plan: DatePlan;
  locationName: string;
  onMarkComplete: (planId: string) => Promise<void>;
}

export function UpcomingDateCard({ plan, locationName, onMarkComplete }: UpcomingDateCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const date = new Date(plan.planned_date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onMarkComplete(plan.id);
    } catch (e) {
      console.error("Failed to complete plan:", e);
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-background/50 border border-border/50 hover:bg-background/80 transition-colors">
      <div className="text-xs font-semibold text-rose-500 tracking-wider uppercase mb-1">
        {date}
      </div>
      <div className="font-medium mb-1">{locationName}</div>
      {plan.outfits && (
        <div className="text-sm text-foreground/60 italic mt-2 border-l-2 border-rose-200 dark:border-rose-900 pl-2">
          &quot;{plan.outfits}&quot;
        </div>
      )}

      {/* Mark Complete */}
      <div className="mt-3 flex items-center gap-2">
        {confirming ? (
          <>
            <p className="text-xs text-foreground/60 flex-1">Mark this date as done?</p>
            <Button
              size="xs"
              radius="xl"
              loading={loading}
              onClick={handleConfirm}
              leftSection={!loading ? <CalendarCheck className="w-3 h-3" /> : undefined}
              className="!bg-emerald-600 hover:!bg-emerald-700 !text-white transition-colors shadow-sm shadow-emerald-500/20"
            >
              Yes, done!
            </Button>
            <Button
              size="xs"
              radius="xl"
              variant="subtle"
              onClick={() => setConfirming(false)}
              className="!text-foreground/50 hover:!text-foreground/80"
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            size="xs"
            radius="xl"
            variant="subtle"
            onClick={() => setConfirming(true)}
            leftSection={<CalendarCheck className="w-3 h-3" />}
            className="!text-foreground/40 hover:!text-emerald-600 hover:!bg-emerald-500/10 transition-colors ml-auto"
          >
            Mark Complete
          </Button>
        )}
      </div>
    </div>
  );
}
