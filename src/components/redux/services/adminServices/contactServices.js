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

const contactServices = {
    getAllContacts: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/contacts`,
            getAuthHeaders()
        );
        return response.data;
    },

    deleteContact: async (id) => {
        const response = await axios.delete(
            `${ADMIN_API_URL}/contacts/${id}`,
            getAuthHeaders()
        );
        return response.data;
    },
};

export default contactServices;