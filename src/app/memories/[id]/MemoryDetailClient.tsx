"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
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

const AUTOPLAY_MS = 3000;

export default function MemoryDetailClient({
  notes, createdAt, imageUrls, location, plannedDate, outfits,
}: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  // Increment key on each auto-advance to restart the progress bar CSS animation
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (imageUrls.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIdx(i => (i + 1) % imageUrls.length);
      setProgressKey(k => k + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [imageUrls.length, paused]);

  const goTo = (i: number) => {
    if (i === activeIdx) return;
    setActiveIdx(i);
    setProgressKey(k => k + 1);
    setPaused(true);
    setTimeout(() => setPaused(false), 6000);
  };

  const dateLabel = plannedDate
    ? new Date(plannedDate).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })
    : new Date(createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  const hasImages = imageUrls.length > 0;
  const heartPositions = [12, 28, 45, 62, 78];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-rose-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[45%] bg-pink-400/10 rounded-full blur-[120px] pointer-events-none" />

      {mounted && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {heartPositions.map((x, i) => (
            <FloatingHeart key={i} delay={i * 0.9} x={x * (typeof window !== "undefined" ? window.innerWidth / 100 : 1)} size={14 + i * 10} />
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <Link href="/memories" className="inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-rose-500 transition-colors mb-8 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to memories
          </Link>
        </motion.div>

        <motion.div
          layout
          className="space-y-8"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* ── Photo viewer ────────────────────────────── */}
          <motion.div
            layout
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="space-y-3 w-full"
          >
            {hasImages ? (
              <>
                {/* Main photo */}
                <motion.div
                  layout
                  className="relative w-full rounded-3xl overflow-hidden bg-foreground/5 shadow-2xl shadow-rose-500/10"
                  style={{ aspectRatio: "16/10", minHeight: 340 }}
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeIdx}
                      src={imageUrls[activeIdx]}
                      alt={`Memory photo ${activeIdx + 1}`}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                  {/* Autoplay progress bar — replays via key */}
                  {imageUrls.length > 1 && !paused && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                      <motion.div
                        key={progressKey}
                        className="h-full bg-rose-400/80 origin-left"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
                      />
                    </div>
                  )}

                  {/* Photo count pill — layoutId makes it morph with dots */}
                  {imageUrls.length > 1 && (
                    <motion.div
                      layout
                      className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/60 text-white backdrop-blur-sm border border-white/10"
                    >
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeIdx}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.2 }}
                          className="block"
                        >
                          {activeIdx + 1} / {imageUrls.length}
                        </motion.span>
                      </AnimatePresence>
                    </motion.div>
                  )}
                </motion.div>

                {/* Thumbnails + dot indicators */}
                {imageUrls.length > 1 && (
                  <LayoutGroup>
                    <div className="space-y-3">
                      {/* Thumbnail strip */}
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {imageUrls.map((url, i) => (
                          <motion.button
                            key={i}
                            type="button"
                            layout
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => goTo(i)}
                            className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden transition-opacity ${
                              i === activeIdx ? "opacity-100" : "opacity-50 hover:opacity-80"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />

                            {/* layoutId ring — slides between active thumbnails */}
                            {i === activeIdx && (
                              <motion.div
                                layoutId="thumb-ring"
                                className="absolute inset-0 rounded-xl ring-2 ring-rose-500 ring-offset-1 ring-offset-background shadow-lg shadow-rose-500/40"
                                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                              />
                            )}
                          </motion.button>
                        ))}
                      </div>

                      {/* Dot indicators — active dot slides */}
                      <div className="flex items-center justify-center gap-2">
                        {imageUrls.map((_, i) => (
                          <motion.button
                            key={i}
                            type="button"
                            onClick={() => goTo(i)}
                            layout
                            className="relative h-1.5 rounded-full overflow-hidden bg-foreground/20 cursor-pointer"
                            animate={{ width: i === activeIdx ? 28 : 8 }}
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          >
                            {i === activeIdx && (
                              <motion.div
                                layoutId="dot-active"
                                className="absolute inset-0 bg-rose-500 rounded-full"
                                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                              />
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </LayoutGroup>
                )}
              </>
            ) : (
              <motion.div layout className="w-full aspect-[4/3] rounded-3xl bg-rose-50 dark:bg-rose-950/20 flex flex-col items-center justify-center gap-3">
                <Camera className="w-12 h-12 text-rose-200 dark:text-rose-800" />
                <p className="text-sm text-foreground/40">No photos for this memory</p>
              </motion.div>
            )}
          </motion.div>

          {/* ── Info cards ──────────────────────────────── */}
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Location */}
            <motion.div
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="glass-panel rounded-3xl px-6 py-5 sm:col-span-2"
            >
              <div className="flex items-center gap-2 text-rose-500 text-xs font-semibold uppercase tracking-wider mb-2">
                <MapPin className="w-3.5 h-3.5" />
                Location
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
              layout
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="glass-panel px-5 py-4 rounded-2xl flex items-center gap-3"
            >
              <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-sm text-foreground/80">{dateLabel}</span>
            </motion.div>

            {/* Photo count */}
            {imageUrls.length > 0 && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28 }}
                className="glass-panel px-5 py-4 rounded-2xl flex items-center gap-3"
              >
                <Camera className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="text-sm text-foreground/80">
                  {imageUrls.length} photo{imageUrls.length > 1 ? "s" : ""} from this date
                </span>
              </motion.div>
            )}

            {/* Outfits */}
            {outfits && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.33 }}
                className="glass-panel px-5 py-4 rounded-2xl space-y-1 sm:col-span-2"
              >
                <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider">
                  <Shirt className="w-3.5 h-3.5" />
                  Outfits
                </div>
                <p className="text-sm text-foreground/70 italic">{outfits}</p>
              </motion.div>
            )}

            {/* Notes */}
            {notes && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.38 }}
                className="relative sm:col-span-2"
              >
                <div className="absolute -top-3 -left-1 text-5xl leading-none text-rose-500/20 font-serif select-none">&ldquo;</div>
                <blockquote className="glass-panel rounded-3xl px-6 py-5 relative">
                  <p className="text-foreground/90 leading-relaxed italic font-serif text-lg">{notes}</p>
                  <motion.div
                    layout
                    className="mt-4 flex items-center gap-1.5 text-rose-400"
                  >
                    <Heart className="w-3.5 h-3.5 fill-rose-400" />
                    <Heart className="w-3 h-3 fill-rose-300 opacity-70" />
                    <Heart className="w-2.5 h-2.5 fill-rose-200 opacity-50" />
                  </motion.div>
                </blockquote>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
