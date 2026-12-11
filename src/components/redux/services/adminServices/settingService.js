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

const settingsService = {
    getSettings: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/settings`,
            getAuthHeaders()
        );
        return response.data;
    },

    updateGeneralSettings: async (data) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/settings/general`,
            data,
            getAuthHeaders()
        );
        return response.data;
    },

    updateThirdPartySettings: async (data) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/settings/third-party`,
            data,
            getAuthHeaders()
        );
        return response.data;
    },

    updateFeatureSettings: async (data) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/settings/features`,
            data,
            getAuthHeaders()
        );
        return response.data;
    }
};

export default settingsService;