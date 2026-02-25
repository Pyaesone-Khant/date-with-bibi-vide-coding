"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function getMemories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memories")
    .select(`
      *,
      date_plans (
        id,
        planned_date,
        locations (
          id,
          name,
          image_url
        )
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching memories:", error);
    return [];
  }

  return data;
}

export async function getMemoryById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memories")
    .select(`
      *,
      date_plans (
        id,
        planned_date,
        outfits,
        locations (
          id,
          name,
          description,
          image_url
        )
      )
    `)
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching memory:", error);
    return null;
  }

  return data;
}

export async function createMemory(formData: {
  date_plan_id: string;
  image_urls?: string[];
  notes?: string;
}) {
  const supabase = await createClient();

  const urls = formData.image_urls ?? [];

  const { data, error } = await supabase
    .from("memories")
    .insert([{
      date_plan_id: formData.date_plan_id,
      image_url: urls[0] ?? null,          // first photo as thumbnail
      image_urls: urls,
      notes: formData.notes || null,
    }])
    .select()
    .single();

  if (error) {
    console.error("Error creating memory:", error);
    throw new Error(error.message);
  }

  revalidatePath("/memories");
  revalidatePath("/admin");

  return data;
}

export async function deleteMemory(memoryId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("memories")
    .delete()
    .eq("id", memoryId);

  if (error) {
    console.error("Error deleting memory:", error);
    throw new Error(error.message);
  }

  revalidatePath("/memories");
  revalidatePath("/admin");
}
