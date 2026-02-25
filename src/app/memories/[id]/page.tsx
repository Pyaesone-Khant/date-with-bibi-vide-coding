import { getMemoryById } from "@/lib/actions/memories";
import { notFound } from "next/navigation";
import MemoryDetailClient from "./MemoryDetailClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function MemoryDetailPage({ params }: Props) {
  const { id } = await params;
  const memory = await getMemoryById(id);
  if (!memory) notFound();

  // Normalise to array for backward compat
  const allUrls: string[] =
    memory.image_urls?.length
      ? memory.image_urls
      : memory.image_url
        ? [memory.image_url]
        : [];

  const plan = memory.date_plans as {
    id: string;
    planned_date: string;
    outfits: string | null;
    locations: { id: string; name: string; description: string | null; image_url: string | null };
  } | null;

  return (
    <MemoryDetailClient
      id={memory.id}
      notes={memory.notes}
      createdAt={memory.created_at}
      imageUrls={allUrls}
      location={plan?.locations ?? null}
      plannedDate={plan?.planned_date ?? null}
      outfits={plan?.outfits ?? null}
    />
  );
}
