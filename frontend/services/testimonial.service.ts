import api from "@/lib/api";

export type TestimonialStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface TestimonialRecord {
    id: string;
    quote: string;
    rating: number;
    status: TestimonialStatus;
    adminNote?: string | null;
    approvedAt?: string | null;
    createdAt: string;
    user?: {
        id: string;
        name?: string | null;
        email?: string | null;
        currentClass?: string | null;
    };
}

export const testimonialService = {
    async submit(data: { quote: string; rating: number }) {
        const response = await api.post("/testimonials", data);
        return response.data as TestimonialRecord;
    },

    async getMine() {
        const response = await api.get("/testimonials/mine");
        const data = response.data;
        return (Array.isArray(data) ? data : []) as TestimonialRecord[];
    },

    async getAdmin(status?: TestimonialStatus | "ALL") {
        const query = status && status !== "ALL" ? `?status=${status}` : "";
        const response = await api.get(`/testimonials/admin${query}`);
        const data = response.data;
        return (Array.isArray(data) ? data : []) as TestimonialRecord[];
    },

    async updateStatus(id: string, data: { status: TestimonialStatus; adminNote?: string }) {
        const response = await api.patch(`/testimonials/admin/${id}/status`, data);
        return response.data as TestimonialRecord;
    }
};
