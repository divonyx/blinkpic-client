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

const analyticsServices = {
    getOverviewAnalytics: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/analytics/overview`,
            getAuthHeaders()
        );
        return response.data;
    },

    getEventsAnalytics: async (params = {}) => {
        const response = await axios.get(
            `${STUDIO_API_URL}/analytics/events`,
            {
                ...getAuthHeaders(),
                params,
            }
        );
        return response.data;
    },
};

export default analyticsServices;