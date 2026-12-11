import axios from "axios";
import { ADMIN_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
        headers: { Authorization: `Bearer ${token}` }
    };
};

const eventsServices = {
    getAllEvents: async (params) => {
        const cleanedParams = {};
        Object.keys(params || {}).forEach(key => {
            if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
                cleanedParams[key] = params[key];
            }
        });
        const queryParams = new URLSearchParams(cleanedParams).toString();
        const response = await axios.get(
            `${ADMIN_API_URL}/events?${queryParams}`,
            getAuthHeaders()
        );
        return response.data;
    },

    getEventById: async (id) => {
        const response = await axios.get(
            `${ADMIN_API_URL}/events/${id}`,
            getAuthHeaders()
        );
        return response.data;
    }
};

export default eventsServices;