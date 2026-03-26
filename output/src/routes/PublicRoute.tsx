import AppLoading from "@/views/components/global/AppLoading";
import MainLayout from "@/views/components/global/layout/MainLayout";
import { Suspense, type PropsWithChildren } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ErrorBoundaryFallback from "./ErrorBoundaryFallback";
export default function PublicRoute({ children }: PropsWithChildren) {
  return (
    <ErrorBoundary FallbackComponent={ErrorBoundaryFallback}>
      <Suspense fallback={<AppLoading />}>
        <MainLayout>{children}</MainLayout>
      </Suspense>
    </ErrorBoundary>
  );
}

