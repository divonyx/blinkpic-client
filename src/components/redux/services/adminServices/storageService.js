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

const storageService = {
    getStorageOverview: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/storage/overview`,
            getAuthHeaders()
        );
        return response.data;
    },

    getStudioStorage: async (params) => {
        const response = await axios.get(
            `${ADMIN_API_URL}/storage/studios`,
            {
                ...getAuthHeaders(),
                params,
            }
        );
        return response.data;
    },
};

export default storageService;