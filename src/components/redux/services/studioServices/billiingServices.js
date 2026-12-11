import axios from "axios";
import { STUDIO_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("studioToken");
    return {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
};

const billingServices = {
    getPlans: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/billing`,
            getAuthHeaders()
        );
        return response.data;
    },

    getCurrentPlan: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/billing/currentPlan`,
            getAuthHeaders()
        );
        return response.data;
    },

    getHistory: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/billing/history`,
            getAuthHeaders()
        );
        return response.data;
    },

    cancelPlan: async () => {
        const response = await axios.post(
            `${STUDIO_API_URL}/billing/cancel-plan`,
            {},
            getAuthHeaders()
        );
        return response.data;
    },

    updateAutoRenewal: async (autoRenewal) => {
        const response = await axios.patch(
            `${STUDIO_API_URL}/billing/auto-renewal`,
            { autoRenewal },
            getAuthHeaders()
        );
        return response.data;
    },

    upgradePlan: async (planId) => {
        const response = await axios.post(
            `${STUDIO_API_URL}/billing/upgrade-plan`,
            { planId },
            getAuthHeaders()
        );
        return response.data;
    },

    createOrder: async (planId) => {
        const response = await axios.post(
            `${STUDIO_API_URL}/billing/create-order`,
            { planId },
            getAuthHeaders()
        );
        return response.data;
    },

    verifyPayment: async (paymentDetails) => {
        const response = await axios.post(
            `${STUDIO_API_URL}/billing/verify-payment`,
            paymentDetails,
            getAuthHeaders()
        );
        return response.data;
    },

    getCardDetails: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/billing/card-details`,
            getAuthHeaders()
        );
        return response.data;
    },

    updateCardDetails: async (cardData) => {
        const response = await axios.patch(
            `${STUDIO_API_URL}/billing/card-details`,
            cardData,
            getAuthHeaders()
        );
        return response.data;
    },
};

export default billingServices;