/**
 * renderWithProviders — wraps a React component in the same provider tree
 * used by the real application so tests exercise real hooks and queries.
 *
 * A fresh QueryClient is created per call so test-suite state never bleeds
 * across tests (React Query caches queries in memory).
 *
 * ── Async / real-fetch pattern ───────────────────────────────────────────────
 *
 * The preferred way to write component integration tests is to let the
 * component make real (MSW-intercepted) fetch calls rather than pre-seeding
 * the React Query cache.  This exercises the full path:
 *
 *   MSW handler → customFetch → React Query → component render
 *
 * and means a broken customFetch, a wrong Content-Type header, or a malformed
 * MSW response body will be caught by the test.
 *
 * HOW to write reliable async assertions
 * ───────────────────────────────────────
 * React Query fires a fetch after the component mounts, then commits the
 * result to its cache as a state update.  Plain synchronous `getBy*` queries
 * run before that update settles, so they see only the loading skeleton.
 *
 * The correct pattern is:
 *
 *   // 1. Wait for the first piece of data you expect:
 *   await screen.findByText(someValue);
 *   // 2. Assert the rest synchronously — they are now in the DOM:
 *   expect(screen.getByText(otherValue)).toBeInTheDocument();
 *
 * `findBy*` queries are async: internally they call `waitFor`, which
 * repeatedly runs the assertion inside `act()`.  Each `act()` call flushes
 * React's pending state updates.  Because setup.ts configures React Query's
 * `notifyManager` to use a *synchronous* scheduler (see next section), the
 * state update and re-render happen inline — `findBy*` reliably observes the
 * updated DOM on its very next poll.
 *
 * WHY two patches are required (setup.ts)
 * ────────────────────────────────────────
 * Two environment-specific quirks in Vitest 3 + jsdom 26 + Node.js 24 prevent
 * the MSW → React Query → component path from working out of the box:
 *
 * 1. React Query v5 scheduler
 *    React Query batches state notifications via Promise microtasks
 *    (`Promise.resolve().then(cb)`).  In jsdom these microtasks don't fire
 *    reliably between Testing Library's act() polling intervals, so data
 *    fetched from MSW never triggers a component re-render.
 *    Fix: `notifyManager.setScheduler(cb => cb())` in setup.ts — notifications
 *    fire synchronously, making every query result immediately visible to the
 *    next `act()` flush or `findBy*` poll.
 *
 * 2. jsdom AbortSignal ↔ undici AbortSignal cross-realm mismatch
 *    React Query passes an AbortSignal to every queryFn; customFetch forwards
 *    it to `fetch(url, { signal })`.  MSW (via @mswjs/interceptors) creates a
 *    native Request with `new Request(url, { signal })` — that constructor
 *    comes from undici, which validates `signal instanceof AbortSignal` using
 *    undici's *own* AbortSignal class captured at module-load time.  jsdom 26
 *    replaces globalThis.AbortController with its own implementation, so React
 *    Query's signals are the wrong class and every fetch throws:
 *        TypeError: RequestInit: Expected signal ("AbortSignal {}") to be an
 *        instance of AbortSignal.
 *    Without the sync scheduler, this rejection is queued but never fires,
 *    leaving React Query permanently in `fetchStatus: "fetching"`.  With the
 *    sync scheduler it fires but errors every query.
 *    Fix: setup.ts wraps globalThis.fetch (after server.listen()) to strip the
 *    signal before it reaches MSW's Request constructor.  Query cancellation
 *    is not needed in unit tests, so this is an acceptable trade-off.
 *
 * ── Pre-seeded cache (legacy) ────────────────────────────────────────────────
 *
 * Passing `queryClient` with pre-seeded data via `qc.setQueryData(...)` is
 * still supported for tests that intentionally bypass the network layer (e.g.
 * pure rendering / layout snapshots).  It does NOT exercise customFetch or the
 * MSW handlers, so it will not catch shape mismatches in the API response.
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
   * before the component first renders.
   *
   * NOTE: pre-seeding bypasses the fetch → parse → render path.  Prefer the
   * async `findBy*` pattern (see module doc above) unless the test is
   * intentionally testing rendering in isolation from the network layer.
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
