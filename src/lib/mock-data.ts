export const mockLocations = [
    {
        id: "1",
        name: "Cozy Café Downtown",
        description: "A lovely corner cafe with great pastries and window seats.",
        image_url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800",
        created_at: new Date().toISOString(),
    },
    {
        id: "2",
        name: "Sunset Picnic at the Park",
        description: "Relaxing afternoon with a blanket, snacks, and a beautiful sunset view.",
        image_url: "https://images.unsplash.com/photo-1587514339461-12c82a2af213?auto=format&fit=crop&q=80&w=800",
        created_at: new Date().toISOString(),
    },
    {
        id: "3",
        name: "Art Museum & Gallery Walk",
        description: "Exploring contemporary art and discussing our favorite pieces.",
        image_url: "https://images.unsplash.com/photo-1518998053401-878c735d4872?auto=format&fit=crop&q=80&w=800",
        created_at: new Date().toISOString(),
    }
];

export const mockDatePlans = [
    {
        id: "101",
        location_id: "1",
        planned_date: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days from now
        outfits: "Casual but cute! Light academia vibe.",
        status: "planned",
        created_at: new Date().toISOString(),
    },
    {
        id: "102",
        location_id: "2",
        planned_date: new Date(Date.now() - 86400000 * 7).toISOString(), // 7 days ago
        outfits: "Comfy outdoor wear",
        status: "completed",
        created_at: new Date().toISOString(),
    }
];

export const mockMemories = [
    {
        id: "201",
        date_plan_id: "102",
        notes: "The sunset was absolutely perfect. We stayed until the stars came out.",
        image_url: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=800",
        created_at: new Date().toISOString(),
    }
];
