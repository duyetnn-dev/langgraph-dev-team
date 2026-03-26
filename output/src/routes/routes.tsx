import { lazy } from "react";

export const routePrivate = [
  {
    id: "HomePage",
    path: "/",
    Component: lazy(
      () => import(/** webpackPrefetch: true */ "@pages/home-page/HomePage")
    ),
    isProtected: true
  },
  {
    id: "PageBuilderPage",
    path: "/page-builder",
    Component: lazy(
      () => import(/** webpackPrefetch: true */ "@pages/page-builder/PageBuilderPage")
    ),
    isProtected: true
  }
];


export const routeAuth = [
  {
    id: "LoginPage",
    path: "/auth/login",
    Component: lazy(
      () => import(/** webpackPrefetch: true */ "@/views/pages/auth/login-page/LoginPage")
    ),
    isProtected: false
  },
  {
    id: "RegisterPage",
    path: "/auth/register",
    Component: lazy(
      () => import(/** webpackPrefetch: true */ "@/views/pages/auth/register-page/RegisterPage")
    ),
    isProtected: false
  }
];

