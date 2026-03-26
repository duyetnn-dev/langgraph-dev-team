/* eslint-disable @typescript-eslint/no-unused-expressions */
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authServiceApi } from "@store/services/authService";
import {
  clearItem,
  readAccessToken,
  readRefreshToken,
  saveAccessToken,
  saveRefreshToken
} from "@utils/localStorage";
import type { AuthInterface } from "../../types/globalType";

const initialState = {
  userProfile: null,
  access_token: readAccessToken() ?? null,
  refresh_token: readRefreshToken() ?? null
} as AuthInterface;

const authSliceReducer = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      {
        payload: { token, refreshToken }
      }: PayloadAction<{
        token?: string;
        refreshToken?: string;
      }>
    ) => {
      if (token) {
        state.access_token = token;
        saveAccessToken(token);
      }
      if (refreshToken) {
        state.refresh_token = refreshToken;
        saveRefreshToken(refreshToken);
      }
    },
    logout: state => {
      state.userProfile = null;
      state.access_token = null;
      state.refresh_token = null;
      clearItem();
    }
  },

  extraReducers: builder => {
    (builder.addMatcher(
      authServiceApi.endpoints.login.matchFulfilled,
      (state, { payload }) => {
        console.log('payload', payload);
        const token = payload?.item?.token;
        const refreshToken = payload?.item?.refreshToken;

        if (token) saveAccessToken(token);
        if (refreshToken) saveRefreshToken(refreshToken);

        return {
          ...state,
          access_token: token ?? null,
          refresh_token: refreshToken ?? null
        };
      }
    ),
      builder.addMatcher(
        authServiceApi.endpoints.getProfile.matchFulfilled,
        (state, { payload }) => {
          return {
            ...state,
            userProfile: {
              id: payload?.id,
              email: payload?.email,
              fullName: payload?.displayName,
              avatar: payload?.avatar,
              phone: payload?.phone
            }
          };
        }
      ));
  }
});
export const { setCredentials, logout } = authSliceReducer.actions;
export default authSliceReducer.reducer;
