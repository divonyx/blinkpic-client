import { configureStore } from "@reduxjs/toolkit";
import adminAuthReducer from "../slices/adminAuthSlice";
import studioAuthReducer from "../slices/studioAuthSlice";

export const store = configureStore({
    reducer: {
        adminAuth: adminAuthReducer,
        studioAuth: studioAuthReducer,
    },
});

export default store;