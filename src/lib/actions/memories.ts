"use server";

import { createClient } from "@/utils/supabase/server";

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
