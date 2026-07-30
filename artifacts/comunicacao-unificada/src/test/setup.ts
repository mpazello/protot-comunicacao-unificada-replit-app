/**
 * Global test setup — runs once before every test suite file.
 *
 * 1. Extends Vitest's expect with @testing-library/jest-dom matchers so we
 *    can write `expect(el).toBeInTheDocument()` etc.
 * 2. Starts the MSW server before all tests and tears it down cleanly after.
 * 3. Resets handlers between tests so one test's overrides don't bleed into
 *    the next.
 * 4. Points the API client at http://localhost so that relative paths like
 *    /api/demandas are intercepted by MSW (which registers on http://localhost).
 *
 * ── React Query v5 + jsdom 26 + MSW v2 compatibility fixes ──────────────────
 *
 * Two patches are required to make the MSW → customFetch → React Query →
 * component render path reliable in this environment:
 *
 * A) notifyManager.setScheduler(cb => cb())
 *    React Query v5 batches state-update notifications through a micro-task
 *    scheduler (Promise.resolve().then(cb)).  In Vitest + jsdom, these batched
 *    microtasks don't reliably fire between Testing Library's act() polling
 *    intervals, so data fetched from MSW never triggers a component re-render.
 *    Setting the scheduler to synchronous makes React Query commit state
 *    updates inline — every query result is immediately visible to the next
 *    `act()` flush or `findBy*` poll.
 *
 * B) fetch wrapper that strips AbortSignal
 *    React Query passes an AbortSignal (from its own AbortController) to every
 *    query function.  customFetch forwards it to `fetch(url, { signal })`.
 *    MSW v2 (via @mswjs/interceptors) constructs a native Request object from
 *    those arguments using Node.js's built-in `new Request(url, { signal })`.
 *    That constructor comes from undici, which validates the signal with
 *    `signal instanceof AbortSignal` using undici's *own* AbortSignal class.
 *    jsdom 26 replaces globalThis.AbortController with its own implementation,
 *    so signals created by React Query fail undici's instanceof check and the
 *    whole fetch rejects with:
 *        TypeError: RequestInit: Expected signal ("AbortSignal {}") to be an
 *        instance of AbortSignal.
 *
 *    The wrapper installed in beforeAll strips the signal from every fetch call
 *    so undici's Request never sees it.  Query cancellation is irrelevant for
 *    unit tests, so losing the signal is an acceptable trade-off.
 */
import "@testing-library/jest-dom";
import { beforeAll, afterAll, afterEach } from "vitest";
import { notifyManager } from "@tanstack/react-query";
import { server } from "./msw-server";
import { setBaseUrl } from "@workspace/api-client-react";

// All customFetch calls will be sent to http://localhost/api/...
// MSW intercepts those at the Node fetch level.
setBaseUrl("http://localhost");

// The default scheduler (Promise microtask) doesn't fire reliably inside
// Testing Library's act() boundaries.  Synchronous scheduling means every
// React Query state update is committed inline, making re-renders predictable.
notifyManager.setScheduler((cb) => cb());

// After server.listen() MSW patches globalThis.fetch.  We wrap that patched
// version to strip AbortSignal — preventing the jsdom/undici cross-realm
// instanceof mismatch described above.
let _originalFetch: typeof globalThis.fetch | undefined;

beforeAll(() => {
  server.listen({
    // Fail loudly for any request that has no matching handler — this surfaces
    // missing mocks quickly rather than silently hanging or returning undefined.
    onUnhandledRequest: "error",
  });

  // Wrap MSW's fetch to strip incompatible AbortSignals.
  // Must be installed AFTER server.listen() so we wrap MSW's patched fetch,
  // not the pre-MSW original.
  _originalFetch = globalThis.fetch;
  globalThis.fetch = async function signalCompatFetch(input, init) {
    if (init?.signal != null) {
      const { signal: _signal, ...rest } = init;
      return _originalFetch!(input, rest);
    }
    return _originalFetch!(input, init);
  };
});

afterEach(() => server.resetHandlers());

afterAll(() => {
  // server.close() restores globalThis.fetch to the pre-MSW original.
  // Our wrapper is automatically discarded here.
  server.close();
});
