"use client";

import { DatePlanModal } from "@/components/DatePlanModal";
import { LocationCard } from "@/components/LocationCard";
import { createDatePlan, updateDatePlan } from "@/lib/actions/plans";
import { type Location, type PlanStatus } from "@/types";
import { LayoutGroup, motion } from "framer-motion";
import { CalendarCheck, Clock, LayoutGrid, Sparkles } from "lucide-react";
import { useState } from "react";

interface DatePlanInfo {
  id: string;
  location_id: string;
  status: PlanStatus;
  planned_date: string;
  outfits?: string | null;
}

type Tab = "all" | "unplanned" | "planned" | "completed";

const TABS: { id: Tab; label: string; icon: typeof LayoutGrid }[] = [
  { id: "all",       label: "All",       icon: LayoutGrid },
  { id: "unplanned", label: "Unplanned", icon: Sparkles },
  { id: "planned",   label: "Planned",   icon: Clock },
  { id: "completed", label: "Completed", icon: CalendarCheck },
];

export function HomeClient({ locations, datePlans }: { locations: Location[]; datePlans: DatePlanInfo[] }) {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("all");

  // Build a map of location_id -> most recent plan info
  const locationPlanMap = new Map<string, DatePlanInfo>();
  for (const plan of datePlans) {
    if (!locationPlanMap.has(plan.location_id)) {
      locationPlanMap.set(plan.location_id, plan);
    }
  }

  // Filter locations based on active tab
  const filteredLocations = locations.filter((loc) => {
    const plan = locationPlanMap.get(loc.id);
    if (activeTab === "all") return true;
    if (activeTab === "unplanned") return !plan;
    return plan?.status === activeTab;
  });

  const handleSelect = (id: string) => {
    const plan = locationPlanMap.get(id);
    // Completed dates cannot be re-planned
    if (plan?.status === "completed") return;
    if (selectedLocation === id && isPlanning) return;
    setSelectedLocation(id);
    setIsPlanning(true);
    setIsSuccess(false);
  };

  const selectedPlan = selectedLocation ? locationPlanMap.get(selectedLocation) : null;
  const existingPlannedPlan = selectedPlan?.status === "planned" ? selectedPlan : null;

  const handleSubmit = async (values: { date: Date | null; outfits?: string }) => {
    if (!selectedLocation || !values.date) return;
    try {
      if (existingPlannedPlan) {
        await updateDatePlan(existingPlannedPlan.id, {
          planned_date: values.date.toString(),
          outfits: values.outfits,
        });
      } else {
        await createDatePlan({
          location_id: selectedLocation,
          planned_date: values.date.toString(),
          outfits: values.outfits,
        });
      }
      setIsSuccess(true);
      setTimeout(() => {
        setSelectedLocation(null);
        setIsPlanning(false);
        setIsSuccess(false);
      }, 4000);
    } catch (e) {
      console.error("Failed to plan date:", e);
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto mb-10"
        >
          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-medium mb-6 backdrop-blur-md border border-rose-500/20">
            <Sparkles className="w-4 h-4" />
            <span>Plan Our Next Adventure</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Where should we go <br className="hidden md:block" />
            <span className="italic font-serif text-rose-600 dark:text-rose-500">together?</span>
          </h1>
          <p className="text-lg md:text-xl text-foreground/70 leading-relaxed">
            I&apos;ve picked out a few options that I think you&apos;ll love. Choose your favorite, tell me when, and I&apos;ll handle the rest.
          </p>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-12"
        >
          <LayoutGroup id="home-tabs">
            <div className="inline-flex items-center gap-1 p-1.5 glass-panel rounded-2xl backdrop-blur-xl">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                // Count for badge
                const count = tab.id === "all"
                  ? locations.length
                  : tab.id === "unplanned"
                    ? locations.filter(l => !locationPlanMap.has(l.id)).length
                    : locations.filter(l => locationPlanMap.get(l.id)?.status === tab.id).length;

                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors z-10 cursor-pointer ${
                      isActive
                        ? "text-white"
                        : "text-foreground/50 hover:text-foreground/80"
                    }`}
                  >
                    {/* Sliding background — layoutId makes it glide between tabs */}
                    {isActive && (
                      <motion.div
                        layoutId="tab-bg"
                        className="absolute inset-0 bg-rose-600 rounded-xl shadow-lg shadow-rose-500/30"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 relative z-10 shrink-0" />
                    <span className="relative z-10">{tab.label}</span>
                    {count > 0 && (
                      <span className={`relative z-10 text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                        isActive ? "bg-white/20 text-white" : "bg-foreground/10 text-foreground/60"
                      }`}>
                        {count}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </LayoutGroup>
        </motion.div>

        {/* Location grid */}
        {locations.length === 0 ? (
          <div className="text-center text-foreground/50 py-20 glass-panel rounded-3xl max-w-lg mx-auto">
            <p className="text-lg">No locations available yet. Add some in the Admin Dashboard!</p>
          </div>
        ) : filteredLocations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center text-foreground/50 py-20 glass-panel rounded-3xl max-w-lg mx-auto"
          >
            <p className="text-lg">No {activeTab} dates yet.</p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {filteredLocations.map((loc, i) => {
              const plan = locationPlanMap.get(loc.id);
              const isCompleted = plan?.status === "completed";
              return (
                <LocationCard
                  key={loc.id}
                  loc={loc}
                  index={i}
                  selected={selectedLocation === loc.id}
                  isSuccess={isSuccess}
                  onClick={() => handleSelect(loc.id)}
                  planStatus={plan?.status || null}
                  disabled={isCompleted}
                />
              );
            })}
          </motion.div>
        )}
      </div>

      <DatePlanModal
        isOpen={isPlanning && !isSuccess && selectedLocation !== null}
        onClose={() => {
          setIsPlanning(false);
          setSelectedLocation(null);
        }}
        onSubmit={handleSubmit}
        existingPlan={existingPlannedPlan ? {
          planned_date: existingPlannedPlan.planned_date,
          outfits: existingPlannedPlan.outfits,
        } : null}
      />
    </>
  );
}
