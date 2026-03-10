import api from '../lib/api';

export interface CreateOrderResponse {
    orderId: string;
    amount: number;           // in paise
    currency: string;
    transactionId: string;
    keyId: string;
}

export interface VerifyPaymentBody {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    courseId?: string;
}

const paymentService = {
    /**
     * Creates a Razorpay order.
     * @param amount - amount in INR (e.g. 499)
     * @param courseId - optional course being purchased
     */
    async createOrder(amount: number, courseId?: string): Promise<CreateOrderResponse> {
        const response = await api.post('/payment/create-order', { amount, courseId });
        return response.data;
    },

    /**
     * Verifies the Razorpay payment signature after checkout success.
     */
    async verifyPayment(body: VerifyPaymentBody) {
        const response = await api.post('/payment/verify', body);
        return response.data;
    },

    /**
     * Gets all transactions (admin only).
     */
    async getTransactions() {
        const response = await api.get('/payment');
        return response.data;
    },

    /**
     * Gets payment health metrics (admin only).
     */
    async getPaymentHealth() {
        const response = await api.get('/payment/admin/health');
        return response.data;
    },
};

export default paymentService;
