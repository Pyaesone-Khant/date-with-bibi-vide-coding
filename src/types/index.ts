export interface Location {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    created_at: string;
}

export type PlanStatus = 'planned' | 'completed';

export interface DatePlan {
    id: string;
    location_id: string;
    planned_date: string;
    outfits: string | null;
    status: PlanStatus;
    created_at: string;
}

export interface DatePlanWithLocation extends DatePlan {
    locations: Location;
}

export interface Memory {
    id: string;
    date_plan_id: string;
    notes: string | null;
    image_url: string | null;
    image_urls: string[];
    created_at: string;
}

export interface MemoryWithRelations extends Memory {
    date_plans: {
        id: string;
        planned_date: string;
        locations: {
            id: string;
            name: string;
            image_url: string | null;
        };
    };
}
