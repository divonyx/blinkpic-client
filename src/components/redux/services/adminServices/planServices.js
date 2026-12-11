import axios from "axios";
import { ADMIN_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
        headers: { Authorization: `Bearer ${token}` }
    };
};

const planService = {
    getAllPlans: async (params) => {
        const queryParams = new URLSearchParams(params).toString();
        const response = await axios.get(
            `${ADMIN_API_URL}/plans?${queryParams}`,
            getAuthHeaders()
        );
        return response.data;
    },

    getPlanById: async (id) => {
        const response = await axios.get(
            `${ADMIN_API_URL}/plans/${id}`,
            getAuthHeaders()
        );
        return response.data;
    },

    addPlan: async (planData) => {
        const response = await axios.post(
            `${ADMIN_API_URL}/plans`,
            planData,
            getAuthHeaders()
        );
        return response.data;
    },

    editPlan: async (id, planData) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/plans/${id}`,
            planData,
            getAuthHeaders()
        );
        return response.data;
    },

    updatePlanStatus: async (id, status) => {
        const response = await axios.patch(
            `${ADMIN_API_URL}/plans/${id}/status`,
            { status },
            getAuthHeaders()
        );
        return response.data;
    },

    getStorageOverview: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/storage/overview`,
            getAuthHeaders()
        );
        return response.data;
    },
};

export default planService;