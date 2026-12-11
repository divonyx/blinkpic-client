import axios from "axios";
import { ADMIN_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");

    return {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
};

const dashboardService = {
    getDashboardStats: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/dashboard/stats`,
            getAuthHeaders()
        );

        return response.data;
    },

    getRecentActivities: async (page = 1, limit = 10) => {
        const response = await axios.get(
            `${ADMIN_API_URL}/dashboard/activity?page=${page}&limit=${limit}`,
            getAuthHeaders()
        );

        return response.data;
    },
};

export default dashboardService;