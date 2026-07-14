import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/store/query-client";
import { AuthProvider } from "@/store/auth-context";
import { TenantProvider } from "@/store/tenant-context";
import { ToastProvider } from "@/components/ui/toast";
import { ErrorBoundary } from "@/components/feedback/error-boundary";
import { AppRouter } from "@/router";

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <TenantProvider>
              <AppRouter />
            </TenantProvider>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
