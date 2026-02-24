"use client";

import { DatePlanModal } from "@/components/DatePlanModal";
import { LocationCard } from "@/components/LocationCard";
import { createDatePlan, updateDatePlan } from "@/lib/actions/plans";
import { type Location, type PlanStatus } from "@/types";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState } from "react";

interface DatePlanInfo {
  id: string;
  location_id: string;
  status: PlanStatus;
  planned_date: string;
  outfits?: string | null;
}

export function HomeClient({ locations, datePlans }: { locations: Location[]; datePlans: DatePlanInfo[] }) {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Build a map of location_id -> most recent plan info
  const locationPlanMap = new Map<string, DatePlanInfo>();
  for (const plan of datePlans) {
    // First plan per location wins (they're ordered by created_at desc)
    if (!locationPlanMap.has(plan.location_id)) {
      locationPlanMap.set(plan.location_id, plan);
    }
  }

  const handleSelect = (id: string) => {
    if (selectedLocation === id && isPlanning) return;
    setSelectedLocation(id);
    setIsPlanning(true);
    setIsSuccess(false);
  };

  // Get the existing plan for the selected location (if any with status "planned")
  const selectedPlan = selectedLocation ? locationPlanMap.get(selectedLocation) : null;
  const existingPlannedPlan = selectedPlan?.status === "planned" ? selectedPlan : null;

  const handleSubmit = async (values: { date: Date | null; outfits?: string }) => {
    if (!selectedLocation || !values.date) return;
    
    try {
      if (existingPlannedPlan) {
        // Update existing plan
        await updateDatePlan(existingPlannedPlan.id, {
          planned_date: values.date.toString(),
          outfits: values.outfits,
        });
      } else {
        // Create new plan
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
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto mb-16"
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
            I've picked out a few options that I think you'll love. Choose your favorite, tell me when, and I'll handle the rest.
          </p>
        </motion.div>

        {locations.length === 0 ? (
          <div className="text-center text-foreground/50 py-20 glass-panel rounded-3xl max-w-lg mx-auto">
            <p className="text-lg">No locations available yet. Add some in the Admin Dashboard!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {locations.map((loc, i) => {
              const plan = locationPlanMap.get(loc.id);
              return (
                <LocationCard
                  key={loc.id}
                  loc={loc}
                  index={i}
                  selected={selectedLocation === loc.id}
                  isSuccess={isSuccess}
                  onClick={() => handleSelect(loc.id)}
                  planStatus={plan?.status || null}
                />
              );
            })}
          </div>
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
