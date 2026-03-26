import { configureStore } from "@reduxjs/toolkit";
import { authServiceApi } from "./services/authService";
import appSliceReducer from "./slices/appSlice";
import authSliceReducer from "./slices/authSlice";
import builderSliceReducer from "./slices/builderSlice";

export const store = configureStore({
  reducer: {
    [authServiceApi.reducerPath]: authServiceApi.reducer,
    app: appSliceReducer,
    auth: authSliceReducer,
    builder: builderSliceReducer
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat([authServiceApi.middleware])
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

