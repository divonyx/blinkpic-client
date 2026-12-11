import axios from "axios";
import { STUDIO_API_URL } from "../../../../config/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("studioToken");
    return {
        headers: { Authorization: `Bearer ${token}` }
    };
};

const studioProfileService = {
    getProfile: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/profile`,
            getAuthHeaders()
        );
        return response.data;
    },

    updateProfile: async (profileData) => {
        const response = await axios.put(
            `${STUDIO_API_URL}/profile`,
            profileData,
            getAuthHeaders()
        );
        return response.data;
    },

    updatePassword: async (passwordData) => {
        const response = await axios.put(
            `${STUDIO_API_URL}/profile/update-password`,
            passwordData,
            getAuthHeaders()
        );
        return response.data;
    }
};

export default studioProfileService;