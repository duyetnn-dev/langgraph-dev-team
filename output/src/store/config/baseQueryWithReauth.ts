/* eslint-disable @typescript-eslint/no-explicit-any */
import { Mutex } from "async-mutex";
import { toast } from "react-toastify";

import { API_BASE_URL, API_PATH } from "@constants/constants";
import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError
} from "@reduxjs/toolkit/query";
import { logout, setCredentials } from "@store/slices/authSlice";
import type { RootState } from "@store/store";
import {
  readAccessToken,
  saveAccessToken,
  saveRefreshToken
} from "@utils/localStorage";

interface AuthProps {
  access_token: null | string;
  refresh_token: null | string;
}

// create a new mutex
const mutex = new Mutex();

const baseQueryNotAuth = fetchBaseQuery({
  baseUrl: API_BASE_URL
});

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: headers => {
    const access_token = readAccessToken();
    if (access_token) {
      headers.set("Authorization", `Bearer ${access_token}`);
    }

    return headers;
  }
});

const trimData = (body: any): any => {
  if (!body) return body;

  if (typeof body === "string") return body.trim();

  if (typeof body === "object" && !(body instanceof FormData)) {
    if (Array.isArray(body)) return body.map(trimData);

    return Object.keys(body).reduce((acc, key) => {
      // Convention: Fields starting with '_' are UI-only and are stripped before sending to the API
      if (key.startsWith("_")) return acc;
      
      return { ...acc, [key]: trimData(body[key]) };
    }, {});
  }

  return body;
};

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  await mutex.waitForUnlock();

  let result: any = await baseQuery(
    typeof args === "string"
      ? args
      : { ...args, body: trimData(args.body), params: trimData(args.params) },
    api,
    extraOptions
  );
  const { access_token, refresh_token }: AuthProps = (
    api.getState() as RootState
  ).auth;

  if (result.error?.status) {
    switch (result.error.status) {
      case 401:
        if (!mutex.isLocked()) {
          const release = await mutex.acquire();
          try {
            if (access_token && refresh_token) {
              const refreshResult: any = await baseQueryNotAuth(
                {
                  url: API_PATH.REFRESH_PATH,
                  method: "POST",
                  body: { refreshToken: refresh_token }
                },
                api,
                extraOptions
              );

              if (refreshResult?.data) {
                saveAccessToken(refreshResult.data?.token);
                saveRefreshToken(refreshResult.data?.refreshToken);

                // reset access_token in redux
                api.dispatch(setCredentials(refreshResult.data));

                // retry the initial queryresult = await baseQuery(args, api, extraOptions)
                result = await baseQuery(args, api, extraOptions);
              } else {
                api.dispatch(logout());
                sessionStorage.clear();
                toast.error(result.error.data.message);
              }
            } else {
              api.dispatch(logout());
              sessionStorage.clear();
              toast.error("Login expired");
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
          } catch (err: any) {
            api.dispatch(logout());
            sessionStorage.clear();
            toast.error("Login expired");
          } finally {
            // release must be called once the mutex should be released again.
            release();
          }
        } else {
          await mutex.waitForUnlock();
          result = await baseQuery(args, api, extraOptions);
        }
        break;
      case 400:
      case 403:
      case 422:
      case 500:
        // eslint-disable-next-line no-case-declarations
        const message = "Something went wrong";
        toast.error(message);
        break;
      case 501:
      case 502:
      case 503:
        toast.error("Internal Server Error");
        break;
    }
  }
  return result;
};
export default baseQueryWithReauth;
