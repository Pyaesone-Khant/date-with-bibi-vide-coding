"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform
} from "framer-motion";
import { ArrowLeft, Calendar, Camera, MapPin, MoveHorizontal, Shirt } from "lucide-react";
import Link from "next/link";
import { useEffect, useCallback as useReactCallback, useState } from "react";

interface Props {
  id: string;
  notes: string | null;
  createdAt: string;
  imageUrls: string[];
  location: { id: string; name: string; description: string | null; image_url: string | null } | null;
  plannedDate: string | null;
  outfits: string | null;
}

// ── Rotation offsets per stack depth for a natural deck look ──────────────────
const DEPTH_ROTATIONS = [1.5, -5, 8, -3, 6];
const DEPTH_Y        = [0, 14, 25, 34, 41];
const DEPTH_SCALE    = [1, 0.94, 0.88, 0.83, 0.78];
const DEPTH_OPACITY  = [1, 0.9, 0.7, 0.45, 0];
const MAX_VISIBLE    = 4;
const AUTOPLAY_MS    = 3000;

// ── Floating heart particle ────────────────────────────────────────────────────
function FloatingHeart({ delay, x, size }: { delay: number; x: number; size: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 80, x }}
      animate={{ opacity: [0, 0.5, 0], y: -160, x: x + (Math.random() - 0.5) * 50 }}
      transition={{ duration: 4 + Math.random() * 2, delay, repeat: Infinity, repeatDelay: Math.random() * 4 + 2 }}
      className="absolute bottom-0 pointer-events-none select-none"
      style={{ fontSize: size }}
    >
      💕
    </motion.div>
  );
}

// ── Single draggable/stackable photo card ─────────────────────────────────────
function PhotoCard({
  url, depth, isTop, onSwipe, showHint, onDragStart,
}: {
  url: string;
  depth: number;
  isTop: boolean;
  onSwipe: () => void;
  showHint: boolean;
  onDragStart: () => void;
}) {
  const x        = useMotionValue(0);
  const rotation = useTransform(x, [-260, 0, 260], [-22 + DEPTH_ROTATIONS[0], DEPTH_ROTATIONS[0], 22 + DEPTH_ROTATIONS[0]]);
  const flyOpacity = useTransform(x, [-160, -80, 0, 80, 160], [0, 1, 1, 1, 0]);

  const handleDragEnd = async (_: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    const flicked = Math.abs(info.velocity.x) > 500;
    const dragged  = Math.abs(info.offset.x) > 110;
    if (flicked || dragged) {
      const dir = (info.offset.x > 0 || info.velocity.x > 0) ? 1 : -1;
      await animate(x, dir * 720, { duration: 0.28, ease: "easeOut" });
      onSwipe();
      x.set(0);
    } else {
      animate(x, 0, { type: "spring", stiffness: 320, damping: 22 });
    }
  };

  const safeDepth = Math.min(depth, MAX_VISIBLE - 1);
  const zIndex    = 50 - depth * 10;

  return (
    <motion.div
      className={`absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl ${isTop ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={isTop ? { x, rotate: rotation, opacity: flyOpacity, zIndex } : { zIndex }}
      animate={!isTop ? {
        y: DEPTH_Y[safeDepth],
        scale: DEPTH_SCALE[safeDepth],
        rotate: DEPTH_ROTATIONS[safeDepth],
        opacity: DEPTH_OPACITY[safeDepth],
      } : { y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      drag={isTop ? "x" : false}
      dragElastic={0.18}
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={isTop ? onDragStart : undefined}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.03 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Memory" className="w-full h-full object-cover pointer-events-none" draggable={false} />

      {/* Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />

      {/* Swipe hint */}
      {isTop && showHint && (
        <motion.div
          className="absolute bottom-5 left-0 right-0 flex justify-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: [0, 1, 0.6, 1], y: 0 }}
          transition={{ delay: 0.9, duration: 0.6, repeat: Infinity, repeatDelay: 2 }}
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-medium border border-white/20">
            <MoveHorizontal className="w-3.5 h-3.5" />
            Swipe to flip
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

// ── Main detail component ──────────────────────────────────────────────────────
export default function MemoryDetailClient({
  notes, createdAt, imageUrls, location, plannedDate, outfits,
}: Props) {
  // cards: [bottom ... top] — top = last element
  const [cards, setCards] = useState(() => imageUrls.map((url, i) => ({ url, id: i })));
  const [mounted, setMounted]       = useState(false);
  const [paused, setPaused]         = useState(false);
  const [swipeCount, setSwipeCount] = useState(0);

  useEffect(() => { setMounted(true); }, []);

  const handleSwipe = useReactCallback(() => {
    setCards(prev => {
      const arr = [...prev];
      const top = arr.pop()!;
      return [top, ...arr];
    });
    setSwipeCount(c => c + 1);
  }, []);

  // Autoplay
  useEffect(() => {
    if (imageUrls.length <= 1 || paused) return;
    const t = setInterval(handleSwipe, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [imageUrls.length, paused, handleSwipe]);

  const topCardId = cards[cards.length - 1]?.id ?? 0;
  const hasImages = imageUrls.length > 0;

  const dateLabel = plannedDate
    ? new Date(plannedDate).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })
    : new Date(createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  const heartPositions = [8, 25, 44, 63, 82];

  return (
    <div className="relative overflow-hidden flex-1">
      {/* Ambient glows */}
      <div className="absolute top-[-10%] left-[-5%] w-[45%] h-[45%] bg-rose-500/20 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-5%] right-[-5%] w-[35%] h-[40%] bg-pink-400/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute top-[40%] right-[20%] w-[20%] h-[20%] bg-violet-400/8 rounded-full blur-[80px] pointer-events-none" />

      {/* Floating hearts */}
      {mounted && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {heartPositions.map((x, i) => (
            <FloatingHeart key={i} delay={i * 1.1} x={x * (window.innerWidth / 100)} size={16 + i * 8} />
          ))}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <Link href="/memories" className="inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-rose-500 transition-colors mb-10 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to memories
          </Link>
        </motion.div>

        {/* ── Side-by-side grid ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* LEFT — Card stack ──────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {hasImages ? (
              <>
                {/* Stack container */}
                <div className="relative mx-auto" style={{ height: 460, maxWidth: 380 }}>
                  {cards.map(({ url, id }, i) => {
                    const depth = cards.length - 1 - i;
                    return (
                      <PhotoCard
                        key={id}
                        url={url}
                        depth={depth}
                        isTop={depth === 0}
                        onSwipe={handleSwipe}
                        showHint={swipeCount === 0 && imageUrls.length > 1}
                        onDragStart={() => { setPaused(true); setTimeout(() => setPaused(false), 6000); }}
                      />
                    );
                  })}
                </div>

                {/* Dot indicators */}
                {imageUrls.length > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    {imageUrls.map((_, i) => (
                      <motion.button
                        key={i}
                        type="button"
                        onClick={() => {
                          // Rotate stack until this photo is on top
                          setCards(prev => {
                            const target = prev.find(c => c.id === i)!;
                            const without = prev.filter(c => c.id !== i);
                            return [...without, target];
                          });
                        }}
                        className="relative h-2 rounded-full overflow-hidden bg-foreground/20 cursor-pointer"
                        animate={{ width: i === topCardId ? 28 : 8 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      >
                        {i === topCardId && (
                          <motion.div
                            layoutId="stack-dot"
                            className="absolute inset-0 bg-rose-500 rounded-full"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-60 rounded-3xl glass-panel">
                <div className="text-center">
                  <Camera className="w-12 h-12 text-rose-200 dark:text-rose-800 mx-auto mb-3" />
                  <p className="text-sm text-foreground/40">No photos for this memory</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* RIGHT — Date info ──────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="space-y-5"
          >
            {/* Location name */}
            <motion.div layout className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Date Spot
              </p>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">
                {location?.name || "Our Date"}
              </h1>
              {location?.description && (
                <p className="text-foreground/60 leading-relaxed text-sm mt-2">{location.description}</p>
              )}
            </motion.div>

            {/* Date */}
            <motion.div
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 glass-panel px-5 py-4 rounded-2xl w-fit"
            >
              <span className="text-xl">📅</span>
              <span className="text-sm text-foreground/80 font-medium">{dateLabel}</span>
            </motion.div>

            {/* Photo count pill */}
            {imageUrls.length > 0 && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="flex items-center gap-3 glass-panel px-5 py-4 rounded-2xl w-fit"
              >
                <span className="text-xl">📷</span>
                <span className="text-sm text-foreground/80 font-medium">
                  {imageUrls.length} photo{imageUrls.length !== 1 ? "s" : ""} from this date
                </span>
              </motion.div>
            )}

            {/* Outfits */}
            {outfits && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-panel px-5 py-4 rounded-2xl"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-foreground/40 mb-1.5 flex items-center gap-1.5">
                  <Shirt className="w-3.5 h-3.5" /> Outfits
                </p>
                <p className="text-foreground/80 italic">{outfits}</p>
              </motion.div>
            )}

            {/* Notes */}
            {notes && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="relative glass-panel rounded-3xl px-6 py-6"
              >
                <span className="absolute -top-5 -left-2 text-[5rem] leading-none text-rose-400/20 font-serif select-none pointer-events-none">
                  &ldquo;
                </span>
                <p className="font-serif italic text-foreground/90 text-lg leading-relaxed relative z-10">
                  {notes}
                </p>
                <div className="mt-4 flex items-center gap-1 text-rose-400 text-sm">
                  ❤️&nbsp;<span className="text-xs">with love</span>
                </div>
              </motion.div>
            )}

            {/* Calendar date added */}
            <motion.p
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              className="text-xs text-foreground/30 flex items-center gap-1.5 pt-1"
            >
              <Calendar className="w-3.5 h-3.5" />
              Memory saved on {new Date(createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
