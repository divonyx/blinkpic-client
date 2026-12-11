import axios from "axios";
import { ADMIN_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
        headers: { Authorization: `Bearer ${token}` }
    };
};

const studioService = {
    getAllStudios: async (params) => {
        const queryParams = new URLSearchParams(params).toString();
        const response = await axios.get(
            `${ADMIN_API_URL}/studio?${queryParams}`,
            getAuthHeaders()
        );
        return response.data;
    },

    getStudioById: async (id) => {
        const response = await axios.get(
            `${ADMIN_API_URL}/studio/${id}`,
            getAuthHeaders()
        );
        return response.data;
    },

    addStudio: async (studioData) => {
        const response = await axios.post(
            `${ADMIN_API_URL}/studio/add`,
            studioData,
            getAuthHeaders()
        );
        return response.data;
    },

    editStudio: async (id, studioData) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/studio/${id}`,
            studioData,
            getAuthHeaders()
        );
        return response.data;
    },

    updateStudioStatus: async (id, status) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/studio/${id}/status`,
            { status },
            getAuthHeaders()
        );
        return response.data;
    }
};

export default studioService;