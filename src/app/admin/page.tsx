import { getLocations } from "@/lib/actions/locations";
import { getCompletedPlans, getUpcomingPlans } from "@/lib/actions/plans";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [locations, upcomingDates, completedDates] = await Promise.all([
    getLocations(),
    getUpcomingPlans(),
    getCompletedPlans(),
  ]);

  return (
    <AdminClient
      locations={locations || []}
      upcomingDates={upcomingDates || []}
      completedDates={completedDates || []}
    />
  );
}
