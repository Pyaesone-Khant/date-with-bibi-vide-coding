import { getLocations } from "@/lib/actions/locations";
import { getDatePlans } from "@/lib/actions/plans";
import { HomeClient } from "./HomeClient";

// Opt out of caching so we always get the latest locations
export const dynamic = "force-dynamic";

export default async function Home() {
  const [locations, datePlans] = await Promise.all([
    getLocations(),
    getDatePlans(),
  ]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/10 rounded-full blur-[120px] pointer-events-none" />

      <HomeClient locations={locations || []} datePlans={datePlans || []} />
    </div>
  );
}
