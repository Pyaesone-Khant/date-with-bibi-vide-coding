"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Calendar, Camera, Heart, MapPin, Shirt } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Props {
  id: string;
  notes: string | null;
  createdAt: string;
  imageUrls: string[];
  location: { id: string; name: string; description: string | null; image_url: string | null } | null;
  plannedDate: string | null;
  outfits: string | null;
}

// Floating heart particle
function FloatingHeart({ delay, x, size }: { delay: number; x: number; size: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 100, x }}
      animate={{ opacity: [0, 0.6, 0], y: -180, x: x + (Math.random() - 0.5) * 60 }}
      transition={{ duration: 4 + Math.random() * 2, delay, repeat: Infinity, repeatDelay: Math.random() * 3 + 1 }}
      className="absolute bottom-0 pointer-events-none select-none"
      style={{ fontSize: size }}
    >
      💕
    </motion.div>
  );
}

export default function MemoryDetailClient({
  notes, createdAt, imageUrls, location, plannedDate, outfits,
}: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const dateLabel = plannedDate
    ? new Date(plannedDate).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })
    : new Date(createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  const hasImages = imageUrls.length > 0;

  const heartPositions = [12, 28, 45, 62, 78];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-rose-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[45%] bg-pink-400/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Floating hearts — only render client side */}
      {mounted && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {heartPositions.map((x, i) => (
            <FloatingHeart key={i} delay={i * 0.9} x={x * (typeof window !== "undefined" ? window.innerWidth / 100 : 8)} size={14 + i * 3} />
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Back button */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <Link
            href="/memories"
            className="inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-rose-500 transition-colors mb-8 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to memories
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* ── Left: Photo viewer ─────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="space-y-3"
          >
            {hasImages ? (
              <>
                {/* Main photo */}
                <div className="relative w-full rounded-3xl overflow-hidden bg-foreground/5 shadow-2xl shadow-rose-500/10 aspect-[4/3]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeIdx}
                      src={imageUrls[activeIdx]}
                      alt={`Memory photo ${activeIdx + 1}`}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Photo count pill */}
                  {imageUrls.length > 1 && (
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/60 text-white backdrop-blur-sm border border-white/10">
                      {activeIdx + 1} / {imageUrls.length}
                    </div>
                  )}

                  {/* Heart overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Thumbnail strip */}
                {imageUrls.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {imageUrls.map((url, i) => (
                      <motion.button
                        key={i}
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveIdx(i)}
                        className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                          i === activeIdx
                            ? "border-rose-500 shadow-md shadow-rose-500/30"
                            : "border-transparent opacity-60 hover:opacity-90"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                      </motion.button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full aspect-[4/3] rounded-3xl bg-rose-50 dark:bg-rose-950/20 flex flex-col items-center justify-center gap-3">
                <Camera className="w-12 h-12 text-rose-200 dark:text-rose-800" />
                <p className="text-sm text-foreground/40">No photos for this memory</p>
              </div>
            )}
          </motion.div>

          {/* ── Right: Info ────────────────────────────── */}
          <div className="space-y-6">
            {/* Location */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <div className="flex items-center gap-2 text-rose-500 text-sm font-medium mb-1">
                <MapPin className="w-4 h-4" />
                <span>Location</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">
                {location?.name || "Our Date"}
              </h1>
              {location?.description && (
                <p className="text-foreground/60 mt-2 leading-relaxed text-sm">{location.description}</p>
              )}
            </motion.div>

            {/* Date */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="flex items-center gap-3 glass-panel px-4 py-3 rounded-2xl w-fit"
            >
              <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-sm text-foreground/80">{dateLabel}</span>
            </motion.div>

            {/* Outfits */}
            {outfits && (
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="glass-panel px-4 py-3 rounded-2xl space-y-1"
              >
                <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider">
                  <Shirt className="w-3.5 h-3.5" />
                  Outfits
                </div>
                <p className="text-sm text-foreground/70 italic">{outfits}</p>
              </motion.div>
            )}

            {/* Notes / Caption */}
            {notes && (
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="relative"
              >
                <div className="absolute -top-3 -left-1 text-5xl leading-none text-rose-500/20 font-serif select-none">
                  &ldquo;
                </div>
                <blockquote className="glass-panel rounded-3xl px-6 py-5 relative">
                  <p className="text-foreground/90 leading-relaxed italic font-serif text-lg">
                    {notes}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-rose-400">
                    <Heart className="w-3.5 h-3.5 fill-rose-400" />
                    <Heart className="w-3 h-3 fill-rose-300 opacity-70" />
                    <Heart className="w-2.5 h-2.5 fill-rose-200 opacity-50" />
                  </div>
                </blockquote>
              </motion.div>
            )}

            {/* Animated photo count summary */}
            {imageUrls.length > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-xs text-foreground/40 flex items-center gap-1"
              >
                <Camera className="w-3.5 h-3.5" />
                {imageUrls.length} photo{imageUrls.length > 1 ? "s" : ""} from this date
              </motion.p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
