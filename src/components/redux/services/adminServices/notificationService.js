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

const notificationService = {
    getNotifications: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/notifications`,
            getAuthHeaders()
        );
        return response.data;
    },

    markAsRead: async (id) => {
        const response = await axios.put(
            `${ADMIN_API_URL}/notifications/${id}/read`,
            {},
            getAuthHeaders()
        );
        return response.data;
    },

    markAllRead: async () => {
        const response = await axios.put(
            `${ADMIN_API_URL}/notifications/mark-all-read`,
            {},
            getAuthHeaders()
        );
        return response.data;
    },

    deleteNotification: async (id) => {
        const response = await axios.delete(
            `${ADMIN_API_URL}/notifications/${id}`,
            getAuthHeaders()
        );
        return response.data;
    },

    clearAllNotifications: async () => {
        const response = await axios.delete(
            `${ADMIN_API_URL}/notifications`,
            getAuthHeaders()
        );
        return response.data;
    },
};

export default notificationService;