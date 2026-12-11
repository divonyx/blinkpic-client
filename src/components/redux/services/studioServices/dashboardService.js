import axios from "axios";
import { STUDIO_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("studioToken");
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

const dashboardService = {
    getDashboardData: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/dashboard`,
            getAuthHeaders()
        );
        return response.data;
    },

    getFaceAIFeed: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/dashboard/face-ai-feed`,
            getAuthHeaders()
        );
        return response.data;
    }
};

export default dashboardService;