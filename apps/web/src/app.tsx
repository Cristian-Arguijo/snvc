import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/store/query-client";
import { AuthProvider } from "@/store/auth-context";
import { TenantProvider } from "@/store/tenant-context";
import { ToastProvider } from "@/components/ui/toast";
import { ErrorBoundary } from "@/components/feedback/error-boundary";
import { AppRouter } from "@/router";
import { I18nProvider } from "@/i18n/i18n";

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <TenantProvider>
              <I18nProvider>
                <AppRouter />
              </I18nProvider>
            </TenantProvider>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
