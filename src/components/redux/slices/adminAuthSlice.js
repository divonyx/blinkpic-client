import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { ADMIN_API_URL } from "../../../config/api";

// admin login
export const loginAdmin = createAsyncThunk(
    "adminAuth/login",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${ADMIN_API_URL}/auth/login`,
                credentials
            );
            localStorage.setItem("adminToken", response.data.token);
            localStorage.setItem("adminData", JSON.stringify(response.data.data));
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Failed to login");
        }
    }
);

// admin forgot password
export const forgotPasswordAdmin = createAsyncThunk(
    "adminAuth/forgotPassword",
    async (emailData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${ADMIN_API_URL}/auth/forgot-password`,
                emailData
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to send reset email"
            );
        }
    }
);

const adminAuthSlice = createSlice({
    name: "adminAuth",
    initialState: {
        admin: localStorage.getItem("adminData") ? JSON.parse(localStorage.getItem("adminData")) : null,
        token: localStorage.getItem("adminToken") || null,
        loading: false,
        error: null,
        message: null,
    },
    reducers: {
        logoutAdmin: (state) => {
            state.admin = null;
            state.token = null;
            state.error = null;
            localStorage.removeItem("adminToken");
            localStorage.removeItem("adminData");
        },
        clearAdminErrors: (state) => {
            state.error = null;
            state.message = null;
        },
        updateAdminData: (state, action) => {
            state.admin = action.payload;
            localStorage.setItem("adminData", JSON.stringify(action.payload));
        }
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginAdmin.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginAdmin.fulfilled, (state, action) => {
                state.loading = false;
                state.token = action.payload.token;
                state.admin = action.payload.data;
            })
            .addCase(loginAdmin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Forgot Password
            .addCase(forgotPasswordAdmin.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(forgotPasswordAdmin.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
            })
            .addCase(forgotPasswordAdmin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { logoutAdmin, clearAdminErrors, updateAdminData } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;