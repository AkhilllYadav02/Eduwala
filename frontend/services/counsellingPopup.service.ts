import api from "@/lib/api";

export interface InitiateResponse {
    leadId: string;
    orderId: string;
    amount: number;   // in paise
    currency: string;
    keyId: string;
}

const counsellingPopupService = {
    async initiate(body: {
        name: string;
        phone: string;
        email: string;
    }): Promise<InitiateResponse> {
        const res = await api.post("/counselling-popup/initiate", body);
        return res.data;
    },

    async verify(body: {
        leadId: string;
        razorpayOrderId: string;
        razorpayPaymentId: string;
        razorpaySignature: string;
    }) {
        const res = await api.post("/counselling-popup/verify", body);
        return res.data;
    },
};

export default counsellingPopupService;
