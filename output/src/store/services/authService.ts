import type { LoginPayloadProps, RegisterPayloadProps } from "@/types/globalType";
import { API_PATH } from "@constants/constants";
import { createApi } from "@reduxjs/toolkit/query/react";
import baseQueryWithReauth from "@store/config/baseQueryWithReauth";

export const authServiceApi = createApi({
  reducerPath: "authServiceApi",
  baseQuery: baseQueryWithReauth,
  keepUnusedDataFor: 0,
  tagTypes: ["userProfile"],
  endpoints: builder => ({
    register: builder.mutation({
      query: (registerPayload: RegisterPayloadProps) => ({
        url: API_PATH.REGISTER_PATH,
        method: "POST",
        body: registerPayload
      })
    }),
    login: builder.mutation({
      query: (loginPayload: LoginPayloadProps) => ({
        url: API_PATH.LOGIN_PATH,
        method: "POST",
        body: loginPayload
      })
    }),
    getProfile: builder.query({
      query: () => ({
        url: API_PATH.PROFILE_PATH
      }),
      providesTags: ["userProfile"]
    })
  })
});

export const { useGetProfileQuery, useLoginMutation, useRegisterMutation } = authServiceApi;
