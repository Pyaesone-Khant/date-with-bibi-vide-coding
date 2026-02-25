"use client";

import { signOut } from "@/app/login/actions";
import { AddLocationModal } from "@/components/AddLocationModal";
import { AddMemoryModal } from "@/components/AddMemoryModal";
import { CompletedDateCard } from "@/components/CompletedDateCard";
import { LocationCard } from "@/components/LocationCard";
import { UpcomingDateCard } from "@/components/UpcomingDateCard";
import { createLocation } from "@/lib/actions/locations";
import { createMemory } from "@/lib/actions/memories";
import { completeDatePlan } from "@/lib/actions/plans";
import { type DatePlanWithLocation, type Location } from "@/types";
import { Button } from "@mantine/core";
import { CalendarCheck, CalendarHeart, LogOut, MapPin, Plus } from "lucide-react";
import { useState } from "react";

type CompletedPlan = DatePlanWithLocation & {
  memories: { id: string }[];
};

interface AdminClientProps {
  locations: Location[];
  upcomingDates: DatePlanWithLocation[];
  completedDates: CompletedPlan[];
}

export function AdminClient({ locations, upcomingDates, completedDates }: AdminClientProps) {
  const [signingOut, setSigningOut] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [memoryModalPlan, setMemoryModalPlan] = useState<CompletedPlan | null>(null);

  const handleAddLocation = async (values: { name: string; description: string; image_url: string }) => {
    await createLocation({
      name: values.name,
      description: values.description || undefined,
      image_url: values.image_url || undefined,
    });
    setAddModalOpen(false);
  };

  const handleAddMemory = async (values: { image_urls?: string[]; notes?: string }) => {
    if (!memoryModalPlan) return;
    await createMemory({
      date_plan_id: memoryModalPlan.id,
      image_urls: values.image_urls,
      notes: values.notes,
    });
    setMemoryModalPlan(null);
  };

  const handleMarkComplete = async (planId: string) => {
    await completeDatePlan(planId);
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Admin Dashboard</h1>
            <p className="text-foreground/70">Manage your locations and view date plans.</p>
          </div>
          <form action={async () => {
            setSigningOut(true);
            await signOut();
          }}>
            <Button
              type="submit"
              variant="subtle"
              radius="md"
              loading={signingOut}
              className="flex items-center gap-2 !px-3 !py-2 !bg-foreground/5 hover:!bg-rose-500/10 !text-foreground/70 hover:!text-rose-600 dark:hover:!text-rose-400 text-sm font-medium transition-colors"
              leftSection={<LogOut className="w-4 h-4" />}
            >
              Sign Out
            </Button>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Col: Locations */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <MapPin className="text-rose-500 w-5 h-5" />
                Locations Vault
              </h2>
              <Button
                radius="xl"
                className="flex items-center gap-2 !bg-rose-600 hover:!bg-rose-700 !text-white transition-colors shadow-sm shadow-rose-500/20"
                leftSection={<Plus className="w-4 h-4" />}
                onClick={() => setAddModalOpen(true)}
              >
                Add Location
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {locations.length === 0 ? (
                <p className="text-sm text-foreground/50 text-center py-8 col-span-full">No locations found. Add one to get started!</p>
              ) : (
                locations.map((loc, i) => (
                  <LocationCard
                    key={loc.id}
                    loc={loc}
                    index={i}
                    selected={false}
                    isSuccess={false}
                    onClick={() => {}}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right Col: Plans */}
          <div className="space-y-8 order-first lg:order-last">
            {/* Upcoming Plans */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <CalendarHeart className="text-rose-500 w-5 h-5" />
                Upcoming Plans
              </h2>
              <div className="glass-panel p-6 rounded-3xl flex flex-col gap-4">
                {upcomingDates.length === 0 ? (
                  <p className="text-sm text-foreground/50 text-center py-8">No planned dates yet.</p>
                ) : (
                  upcomingDates.map((plan) => {
                    const loc = plan.locations;
                    return (
                      <UpcomingDateCard
                        key={plan.id}
                        plan={plan}
                        locationName={loc?.name || "Unknown Location"}
                        onMarkComplete={handleMarkComplete}
                      />
                    );
                  })
                )}
              </div>
            </div>

            {/* Completed Dates */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <CalendarCheck className="text-emerald-500 w-5 h-5" />
                Completed Dates
              </h2>
              <div className="flex flex-col gap-4">
                {completedDates.length === 0 ? (
                  <div className="glass-panel p-6 rounded-3xl">
                    <p className="text-sm text-foreground/50 text-center py-4">No completed dates yet.</p>
                  </div>
                ) : (
                  completedDates.map((plan) => {
                    const loc = plan.locations;
                    return (
                      <CompletedDateCard
                        key={plan.id}
                        locationName={loc?.name || "Unknown Location"}
                        locationImageUrl={loc?.image_url}
                        plannedDate={plan.planned_date}
                        memoriesCount={plan.memories?.length ?? 0}
                        onAddMemory={() => setMemoryModalPlan(plan)}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddLocationModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddLocation}
      />

      <AddMemoryModal
        isOpen={memoryModalPlan !== null}
        onClose={() => setMemoryModalPlan(null)}
        onSubmit={handleAddMemory}
        locationName={memoryModalPlan?.locations?.name}
      />
    </>
  );
}
