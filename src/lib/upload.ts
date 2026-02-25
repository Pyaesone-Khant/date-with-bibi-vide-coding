import { createClient } from "@/utils/supabase/client";

/**
 * Uploads a file to Supabase Storage in the `uploads` bucket.
 * @param file - The File object to upload
 * @param folder - Subfolder inside the bucket: "locations" | "memories"
 * @returns The public URL of the uploaded file
 */
export async function uploadFile(file: File, folder: "locations" | "memories"): Promise<string> {
    const supabase = createClient();

    const ext = file.name.split(".").pop();
    const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
        .from("uploads")
        .upload(filename, file, {
            cacheControl: "3600",
            upsert: false,
        });

    if (error) {
        throw new Error(`Upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from("uploads").getPublicUrl(filename);
    return data.publicUrl;
}
