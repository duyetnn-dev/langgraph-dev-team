import AppLoading from "@/views/components/global/AppLoading";
import { Suspense, type PropsWithChildren } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ErrorBoundaryFallback from "./ErrorBoundaryFallback";

export default function AuthRoute({ children }: PropsWithChildren) {
  return (
    <ErrorBoundary FallbackComponent={ErrorBoundaryFallback}>
      <Suspense fallback={<AppLoading />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}
