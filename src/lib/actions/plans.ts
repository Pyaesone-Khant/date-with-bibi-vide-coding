"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function getUpcomingPlans() {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("date_plans")
        .select(`
      *,
      locations (
        id,
        name,
        description,
        image_url
      )
    `)
        .eq("status", "planned")
        .order("planned_date", { ascending: true });

    if (error) {
        console.error("Error fetching upcoming plans:", error);
        return [];
    }

    return data;
}

export async function getDatePlans() {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("date_plans")
        .select("id, location_id, status, planned_date, outfits")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error fetching date plans:", error);
        return [];
    }

    return data;
}

export async function createDatePlan(formData: {
    location_id: string;
    planned_date: string;
    outfits?: string;
}) {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("date_plans")
        .insert([{
            location_id: formData.location_id,
            planned_date: formData.planned_date,
            outfits: formData.outfits || null,
            status: "planned"
        }])
        .select()
        .single();

    if (error) {
        console.error("Error creating date plan:", error);
        throw new Error(error.message);
    }

    revalidatePath("/admin");
    revalidatePath("/");

    return data;
}

export async function updateDatePlan(
    planId: string,
    formData: {
        planned_date: string;
        outfits?: string;
    }
) {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("date_plans")
        .update({
            planned_date: formData.planned_date,
            outfits: formData.outfits || null,
        })
        .eq("id", planId)
        .select()
        .single();

    if (error) {
        console.error("Error updating date plan:", error);
        throw new Error(error.message);
    }

    revalidatePath("/admin");
    revalidatePath("/");

    return data;
}
