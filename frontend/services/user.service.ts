import api from "@/lib/api";

export interface UserProfileUpdate {
    currentClass?: string;
    targetExam?: string;
    image?: string;
    preferredLanguage?: string;
    medium?: string;
    careerGoal?: string;
    budgetRange?: string;
    targetLocation?: string;
}

export const userService = {
    async uploadAvatar(formData: FormData) {
        const response = await api.post('/upload/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    async updateProfile(userId: string, data: UserProfileUpdate) {
        const response = await api.patch(`/users/${userId}`, data);
        return response.data;
    },

    async getProfile(userId: string) {
        const response = await api.get(`/users/${userId}`);
        return response.data;
    },

    async getModuleCompletions(userId: string, courseId: string): Promise<string[]> {
        const response = await api.get(`/users/${userId}/courses/${courseId}/module-completions`);
        return response.data.completedModuleIds ?? [];
    },

    async markModuleComplete(userId: string, moduleId: string) {
        const response = await api.post(`/users/${userId}/modules/${moduleId}/complete`);
        return response.data;
    },
};

