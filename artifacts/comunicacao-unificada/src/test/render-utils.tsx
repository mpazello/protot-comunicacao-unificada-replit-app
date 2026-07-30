/**
 * renderWithProviders — wraps a React component in the same provider tree
 * used by the real application so tests exercise real hooks and queries.
 *
 * A fresh QueryClient is created per call so test-suite state never bleeds
 * across tests (React Query caches queries in memory).
 */
import { type ReactElement } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

interface RenderWithProvidersOptions extends Omit<RenderOptions, "wrapper"> {
  /** Initial route path, e.g. "/demandas/demanda-1". Defaults to "/". */
  initialPath?: string;
  /**
   * Optionally pass a pre-seeded QueryClient so tests can set up cache data
   * before the component first renders (avoiding post-render act() race
   * conditions with React Query v5 observer subscriptions).
   */
  queryClient?: QueryClient;
}

export function renderWithProviders(
  ui: ReactElement,
  { initialPath = "/", queryClient: preSeededClient, ...renderOptions }: RenderWithProvidersOptions = {}
) {
  const queryClient = preSeededClient ?? new QueryClient({
    defaultOptions: {
      queries: {
        // Disable retries so tests fail fast instead of waiting for backoff.
        retry: false,
        // Don't refetch when the test window regains focus.
        refetchOnWindowFocus: false,
      },
    },
  });

  const { hook: locationHook } = memoryLocation({ path: initialPath });

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {/* base="" matches the production App.tsx which uses
            import.meta.env.BASE_URL.replace(/\/$/, '') → "" */}
        <Router hook={locationHook} base="">
          {children}
        </Router>
      </QueryClientProvider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient,
  };
}
