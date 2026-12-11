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

const getMultipartHeaders = () => {
    const token = localStorage.getItem("studioToken");
    return {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
        }
    };
};

const eventService = {
    getAllEvents: async (params = {}) => {
        const response = await axios.get(
            `${STUDIO_API_URL}/events`,
            {
                ...getAuthHeaders(),
                params
            }
        );
        return response.data;
    },

    getEventById: async (id) => {
        const response = await axios.get(
            `${STUDIO_API_URL}/events/${id}`,
            getAuthHeaders()
        );
        return response.data;
    },

    createEvent: async (formData) => {
        const response = await axios.post(
            `${STUDIO_API_URL}/events/create`,
            formData,
            getMultipartHeaders()
        );
        return response.data;
    },

    updateEvent: async (id, formData) => {
        const response = await axios.put(
            `${STUDIO_API_URL}/events/${id}`,
            formData,
            getMultipartHeaders()
        );
        return response.data;
    },

    deleteEvent: async (id) => {
        const response = await axios.delete(
            `${STUDIO_API_URL}/events/${id}`,
            getAuthHeaders()
        );
        return response.data;
    },

    changeEventStatus: async (id, status) => {
        const response = await axios.patch(
            `${STUDIO_API_URL}/events/change-status/${id}`,
            { status },
            getAuthHeaders()
        );
        return response.data;
    }
};

export default eventService;