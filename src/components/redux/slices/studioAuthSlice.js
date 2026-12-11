import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { STUDIO_API_URL } from "../../../config/api";

// studio login
export const loginStudio = createAsyncThunk(
    "studioAuth/login",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${STUDIO_API_URL}/auth/login`,
                credentials
            );
            localStorage.setItem("studioToken", response.data.token);
            localStorage.setItem("studioData", JSON.stringify(response.data.data));
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to login"
            );
        }
    }
);

// studio register
export const registerStudio = createAsyncThunk(
    "studioAuth/register",
    async (studioData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${STUDIO_API_URL}/auth/register`,
                studioData
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to register"
            );
        }
    }
);

// studio forgot password
export const forgotPasswordStudio = createAsyncThunk(
    "studioAuth/forgotPassword",
    async (emailData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${STUDIO_API_URL}/auth/forgot-password`,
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

const studioAuthSlice = createSlice({
    name: "studioAuth",
    initialState: {
        studio: localStorage.getItem("studioData") ? JSON.parse(localStorage.getItem("studioData")) : null,
        token: localStorage.getItem("studioToken") || null,
        loading: false,
        error: null,
        message: null,
    },
    reducers: {
        logoutStudio: (state) => {
            state.studio = null;
            state.token = null;
            state.error = null;
            localStorage.removeItem("studioToken");
            localStorage.removeItem("studioData");
        },
        clearStudioErrors: (state) => {
            state.error = null;
            state.message = null;
        },
        updateStudioData: (state, action) => {
            state.studio = action.payload;
            localStorage.setItem("studioData", JSON.stringify(action.payload));
        }
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginStudio.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginStudio.fulfilled, (state, action) => {
                state.loading = false;
                state.token = action.payload.token;
                state.studio = action.payload.data;
            })
            .addCase(loginStudio.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Register
            .addCase(registerStudio.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(registerStudio.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
            })
            .addCase(registerStudio.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Forgot Password
            .addCase(forgotPasswordStudio.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(forgotPasswordStudio.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
            })
            .addCase(forgotPasswordStudio.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { logoutStudio, clearStudioErrors, updateStudioData } = studioAuthSlice.actions;
export default studioAuthSlice.reducer;