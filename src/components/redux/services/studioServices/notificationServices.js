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

const notificationServices = {
    getNotifications: async () => {
        const response = await axios.get(
            `${STUDIO_API_URL}/notifications`,
            getAuthHeaders()
        );
        return response.data;
    },

    markNotificationRead: async (notificationId) => {
        const response = await axios.put(
            `${STUDIO_API_URL}/notifications/${notificationId}/read`,
            {},
            getAuthHeaders()
        );
        return response.data;
    },

    markAllNotificationsRead: async () => {
        const response = await axios.put(
            `${STUDIO_API_URL}/notifications/mark-all-read`,
            {},
            getAuthHeaders()
        );
        return response.data;
    },

    deleteNotification: async (notificationId) => {
        const response = await axios.delete(
            `${STUDIO_API_URL}/notifications/${notificationId}`,
            getAuthHeaders()
        );
        return response.data;
    },

    deleteAllNotifications: async () => {
        const response = await axios.delete(
            `${STUDIO_API_URL}/notifications`,
            getAuthHeaders()
        );
        return response.data;
    },
};

export default notificationServices;