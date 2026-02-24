import { getLocations } from "@/lib/actions/locations";
import { getUpcomingPlans } from "@/lib/actions/plans";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const locations = (await getLocations()) || [];
  const upcomingDates = (await getUpcomingPlans()) || [];

  return <AdminClient locations={locations} upcomingDates={upcomingDates} />;
}
