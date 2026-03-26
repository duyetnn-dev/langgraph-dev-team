import AppLoading from "@/views/components/global/AppLoading";
import MainLayout from "@/views/components/global/layout/MainLayout";
import { useAppSelector } from "@store/hooks";
import { Suspense, type PropsWithChildren } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Navigate } from "react-router";
import ErrorBoundaryFallback from "./ErrorBoundaryFallback";

export default function PrivateRoute({ children }: PropsWithChildren) {
  const accessToken = useAppSelector(state => state.auth.access_token);

  if (!accessToken) {
    return <Navigate to="/auth/login" replace />;
  }

  return (
    <ErrorBoundary FallbackComponent={ErrorBoundaryFallback}>
      <Suspense fallback={<AppLoading />}>
        <MainLayout>{children}</MainLayout>
      </Suspense>
    </ErrorBoundary>
  );
}
