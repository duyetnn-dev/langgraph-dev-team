import type { FallbackProps } from "react-error-boundary";

function ErrorBoundaryFallback({ error }: FallbackProps) {
  const handleGoBack = () => {
    window.location.reload();
  };

  return (
    <div>
      <div className="py-10">
        <h2 className="font-semibold text-2xl">
          Có lỗi xảy ra trong quá trình xử lý.
        </h2>
        {import.meta.env.VITE_APP_NODE_ENV &&
          import.meta.env.VITE_APP_NODE_ENV === "dev" && (
            <p>
              <pre>
                {error instanceof Error ? error.message : String(error)}
              </pre>
            </p>
          )}
      </div>
      <button
        className="flex items-center justify-center fs-14 h-10 py-4 px-6 w-45 font-semibold"
        onClick={handleGoBack}
      >
        Vui lòng thử lại.
      </button>
    </div>
  );
}

export default ErrorBoundaryFallback;
