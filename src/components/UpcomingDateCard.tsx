import { type DatePlan } from "@/types";

interface UpcomingDateCardProps {
  plan: DatePlan;
  locationName: string;
}

export function UpcomingDateCard({ plan, locationName }: UpcomingDateCardProps) {
  const date = new Date(plan.planned_date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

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
    </div>
  );
}
