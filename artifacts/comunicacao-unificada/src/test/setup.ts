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
 */
import "@testing-library/jest-dom";
import { beforeAll, afterAll, afterEach } from "vitest";
import { server } from "./msw-server";
import { setBaseUrl } from "@workspace/api-client-react";

// All customFetch calls will be sent to http://localhost/api/...
// MSW intercepts those at the Node fetch level.
setBaseUrl("http://localhost");

beforeAll(() =>
  server.listen({
    // Fail loudly for any request that has no matching handler — this surfaces
    // missing mocks quickly rather than silently hanging or returning undefined.
    onUnhandledRequest: "error",
  })
);

afterEach(() => server.resetHandlers());

afterAll(() => server.close());
