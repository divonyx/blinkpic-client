import axios from "axios";
import { ADMIN_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
        headers: { Authorization: `Bearer ${token}` }
    };
};

const adminProfileService = {
    getProfile: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/profile`,
            getAuthHeaders()
        );
        return response.data;
    },

    updateProfile: async (profileData) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/profile`,
            profileData,
            getAuthHeaders()
        );
        return response.data;
    },

    updatePassword: async (passwordData) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/profile/update-password`,
            passwordData,
            getAuthHeaders()
        );
        return response.data;
    }
};

export default adminProfileService;