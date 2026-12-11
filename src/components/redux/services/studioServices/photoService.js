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

const photoService = {
    uploadPhotos: async (formData) => {
        const response = await axios.post(
            `${STUDIO_API_URL}/photos/upload`,
            formData,
            getMultipartHeaders()
        );
        return response.data;
    },

    getEventPhotos: async (eventId) => {
        const response = await axios.get(
            `${STUDIO_API_URL}/photos/event/${eventId}`,
            getAuthHeaders()
        );
        return response.data;
    },

    deletePhoto: async (id) => {
        const response = await axios.delete(
            `${STUDIO_API_URL}/photos/${id}`,
            getAuthHeaders()
        );
        return response.data;
    }
};

export default photoService;