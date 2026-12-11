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

const revenueService = {
    getRevenueOverview: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/revenue/overview`,
            getAuthHeaders()
        );
        return response.data;
    },

    getRevenueTransactions: async () => {
        const response = await axios.get(
            `${ADMIN_API_URL}/revenue/transactions`,
            getAuthHeaders()
        );
        return response.data;
    },
};

export default revenueService;