"use client";

import { uploadFile } from "@/lib/upload";
import { Camera, Loader2, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ── Single-slot uploader (used by AddLocationModal) ──────────────────────────

interface SingleImageUploaderProps {
  folder: "locations" | "memories";
  label?: string;
  onUploaded: (url: string) => void;
  onCleared: () => void;
}

export function ImageUploader({ folder, onUploaded, onCleared, label = "Photo" }: SingleImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) { setError("Please select an image file."); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Image must be under 10 MB."); return; }
    setError(null);
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const url = await uploadFile(file, folder);
      onUploaded(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    setPreview(null); setError(null);
    if (inputRef.current) inputRef.current.value = "";
    onCleared();
  };

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-rose-500">
        {label} <span className="text-foreground/40 font-normal">(Optional)</span>
      </p>

      {preview ? (
        <div className="relative w-full rounded-xl overflow-hidden border border-border/50 bg-foreground/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
          {uploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 backdrop-blur-sm">
              <Loader2 className="w-6 h-6 text-white animate-spin" />
              <span className="text-xs text-white font-medium">Uploading…</span>
            </div>
          )}
          {!uploading && (
            <button type="button" onClick={handleClear}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
          className={`w-full h-36 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${dragging ? "border-rose-500 bg-rose-500/10" : "border-border/50 hover:border-rose-400/60 hover:bg-rose-500/5"}`}>
          <Camera className={`w-7 h-7 transition-colors ${dragging ? "text-rose-500" : "text-foreground/30"}`} />
          <span className={`text-sm transition-colors ${dragging ? "text-rose-500" : "text-foreground/40"}`}>
            {dragging ? "Drop it!" : "Click or drag an image here"}
          </span>
        </button>
      )}

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

// ── Multi-slot uploader (up to 5, used by AddMemoryModal) ─────────────────────

interface MultiImageUploaderProps {
  folder: "locations" | "memories";
  maxFiles?: number;
  onChanged: (urls: string[]) => void;
}

interface Slot {
  id: number;
  preview: string;
  url: string | null;   // null while uploading
  uploading: boolean;
  error: string | null;
}

let _nextId = 0;
const newSlot = (): Slot => ({ id: _nextId++, preview: "", url: null, uploading: false, error: null });

export function MultiImageUploader({ folder, maxFiles = 5, onChanged }: MultiImageUploaderProps) {
  const addInputRef = useRef<HTMLInputElement>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  // Keep a stable ref to the callback so the effect below doesn't re-run on every render
  const onChangedRef = useRef(onChanged);
  useEffect(() => { onChangedRef.current = onChanged; });

  // Notify the parent AFTER every render where slots changed — never inside an updater
  useEffect(() => {
    onChangedRef.current(slots.filter(s => s.url).map(s => s.url!));
  }, [slots]);

  const handleFiles = async (files: FileList) => {
    const remaining = maxFiles - slots.length;
    const toProcess = Array.from(files).slice(0, remaining);

    const newSlots: Slot[] = toProcess.map(_ => newSlot());
    const previews = toProcess.map(f => URL.createObjectURL(f));
    const withPreviews = newSlots.map((s, i) => ({ ...s, preview: previews[i], uploading: true }));

    setSlots(prev => [...prev, ...withPreviews]);

    // Upload each file concurrently
    await Promise.all(toProcess.map(async (file, i) => {
      const slot = withPreviews[i];
      try {
        const url = await uploadFile(file, folder);
        setSlots(prev => prev.map(s => s.id === slot.id ? { ...s, url, uploading: false } : s));
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Upload failed";
        setSlots(prev => prev.map(s => s.id === slot.id ? { ...s, uploading: false, error: msg } : s));
      }
    }));
  };

  const removeSlot = (id: number) => {
    setSlots(prev => prev.filter(s => s.id !== id));
    if (addInputRef.current) addInputRef.current.value = "";
  };

  const canAdd = slots.length < maxFiles;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-rose-500">
          Photos <span className="text-foreground/40 font-normal">(up to {maxFiles}, optional)</span>
        </p>
        <span className="text-xs text-foreground/40">{slots.length}/{maxFiles}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {/* Existing slot thumbnails */}
        {slots.map(slot => (
          <div key={slot.id} className="relative aspect-square rounded-xl overflow-hidden border border-border/50 bg-foreground/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slot.preview} alt="Upload preview" className="w-full h-full object-cover" />

            {/* Uploading spinner */}
            {slot.uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}

            {/* Error state */}
            {slot.error && !slot.uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-red-900/70 backdrop-blur-sm px-1">
                <p className="text-[10px] text-white text-center leading-tight">{slot.error}</p>
              </div>
            )}

            {/* Remove button */}
            {!slot.uploading && (
              <button type="button" onClick={() => removeSlot(slot.id)}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 hover:bg-black/90 flex items-center justify-center text-white transition-colors">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}

        {/* Add-more slot */}
        {canAdd && (
          <button type="button" onClick={() => addInputRef.current?.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-border/40 hover:border-rose-400/60 hover:bg-rose-500/5 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer">
            <Plus className="w-5 h-5 text-foreground/30" />
            <span className="text-[11px] text-foreground/30">Add</span>
          </button>
        )}
      </div>

      <input
        ref={addInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files?.length) handleFiles(e.target.files); }}
      />
    </div>
  );
}
