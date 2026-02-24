"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function getLocations() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("locations")
        .select("*")
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Error fetching locations:", error);
        return [];
    }

    return data;
}

export async function createLocation(formData: {
    name: string;
    description?: string;
    image_url?: string;
}) {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("locations")
        .insert([{
            name: formData.name,
            description: formData.description || null,
            image_url: formData.image_url || null,
        }])
        .select()
        .single();

    if (error) {
        console.error("Error creating location:", error);
        throw new Error(error.message);
    }

    revalidatePath("/admin");
    revalidatePath("/");

    return data;
}
