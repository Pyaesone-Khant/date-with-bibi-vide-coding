import { getMemories } from "@/lib/actions/memories";
import { type MemoryWithRelations } from "@/types";
import { CalendarHeart, Camera } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MemoriesPage() {
  const memories = await getMemories() || [];
  return (
    <div className="min-h-screen relative overflow-hidden py-12">
      {/* Background Decor */}
      <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-rose-300/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 mb-6 mx-auto">
            <Camera className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
            Our Memories
          </h1>
          <p className="text-lg text-foreground/70">
            A collection of our favorite moments together. Every completed date is captured here.
          </p>
        </div>

        {memories.length === 0 ? (
          <div className="text-center text-foreground/50 py-20 glass-panel rounded-3xl">
            <CalendarHeart className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No memories yet. Let's go on a date first!</p>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {memories.map((memory: MemoryWithRelations, i: number) => {
              const plan = memory.date_plans;
              const loc = plan?.locations;
              const date = new Date(memory.created_at).toLocaleDateString(undefined, {
                year: 'numeric', month: 'long', day: 'numeric',
              });

              return (
                <div
                  key={memory.id}
                  className="break-inside-avoid glass-panel rounded-3xl p-4 relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
                  
                  {memory.image_url ? (
                    <div className="w-full rounded-2xl overflow-hidden mb-4 bg-foreground/5 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={memory.image_url} alt="Memory" className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700" />
                    </div>
                  ) : (
                    <div className="w-full h-40 rounded-2xl bg-rose-50 dark:bg-rose-950/20 mb-4 flex items-center justify-center">
                      <Camera className="w-8 h-8 text-rose-200 dark:text-rose-800" />
                    </div>
                  )}
                  
                  <div className="px-2 pb-2">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg text-foreground">{loc?.name || "Sweet Date"}</h3>
                      <span className="text-xs font-medium text-rose-500 bg-rose-500/10 px-2 py-1 rounded-full whitespace-nowrap">
                        {date}
                      </span>
                    </div>
                    <p className="text-foreground/80 text-sm leading-relaxed italic font-serif">
                      "{memory.notes}"
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
