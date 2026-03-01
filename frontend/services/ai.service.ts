import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const aiService = {
    async generateMockTest(topic: string, difficulty: string, count: number = 5) {
        const response = await axios.post(`${API_URL}/ai/generate-test`, {
            topic,
            difficulty,
            count
        });
        return response.data;
    },

    async chatWithAi(message: string, history: { role: 'user' | 'ai'; content: string }[] = [], userId?: string, sessionId?: string) {
        const response = await axios.post(`${API_URL}/ai/chat`, {
            message,
            history,
            userId,
            sessionId
        }, {
            timeout: 45000,
        });
        return response.data; // { response: string, sessionId: string }
    },

    async recommendCourses(userProfile: string, availableCourses: string[]) {
        const response = await axios.post(`${API_URL}/ai/recommend`, {
            userProfile,
            availableCourses
        });
        return response.data;
    }
};

export default aiService;
