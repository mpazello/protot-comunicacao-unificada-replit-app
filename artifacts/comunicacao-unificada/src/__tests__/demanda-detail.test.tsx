/**
 * Integration test: Demanda detail page
 *
 * Exercises the full path:
 *   MSW handler → customFetch → React Query → component render
 *
 * Tests render DemandaDetail with a fresh (empty) QueryClient.  React Query
 * fetches data on mount; MSW intercepts the request and returns a fixture
 * payload typed against the generated OpenAPI Demanda schema.  Assertions use
 * `findBy*` (async) so they wait for React Query to commit the response and
 * trigger a re-render before checking the DOM.
 *
 * Spec-contract enforcement:
 *   `mockDemanda` in fixtures.ts is annotated with the generated `Demanda`
 *   TypeScript type.  If the spec renames or removes a required field the
 *   regenerated type causes a compile error — catching the mismatch before a
 *   broken build reaches production.
 *
 *   Because these tests exercise the real fetch path, a bug in customFetch or
 *   a malformed MSW response body would also be caught here (not just at the
 *   raw-fetch layer tested by msw-sanity.test.ts).
 *
 * Async pattern:
 *   `findBy*` internally calls `waitFor`, which wraps each poll in `act()`.
 *   Each `act()` flush lets React commit any pending state updates, including
 *   the re-render triggered by React Query after MSW returns the response.
 *   See render-utils.tsx for a full explanation.
 */
import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw-server";
import { renderWithProviders } from "../test/render-utils";
import { mockDemanda } from "../test/fixtures";
import DemandaDetail from "../pages/demanda-detail";

describe("Demanda detail page", () => {
  it("renders required Demanda fields from the spec", async () => {
    renderWithProviders(<DemandaDetail />, {
      initialPath: `/demandas/${mockDemanda.id}`,
    });

    // findByText waits (via act-wrapped waitFor) for React Query to fetch from
    // MSW and re-render the component with real data — no cache pre-seeding.
    // Required spec fields: title, author, entity, summary, status.
    await screen.findByText(mockDemanda.title);
    expect(screen.getByText(mockDemanda.author)).toBeInTheDocument();
    expect(screen.getByText(mockDemanda.entity)).toBeInTheDocument();
    expect(screen.getByText(mockDemanda.summary)).toBeInTheDocument();
    expect(screen.getAllByText(mockDemanda.status).length).toBeGreaterThan(0);
  });

  it("displays the systemId field from the spec", async () => {
    renderWithProviders(<DemandaDetail />, {
      initialPath: `/demandas/${mockDemanda.id}`,
    });

    // systemId is a required field in the Demanda spec schema.
    // The component renders it as "#<systemId>" (e.g. "#INT-001").
    await screen.findByText(`#${mockDemanda.systemId}`);
  });

  it("shows a not-found message when the API returns 404", async () => {
    // Override the MSW handler to return 404 for this test.
    server.use(
      http.get("http://localhost/api/demandas/:id", () =>
        new HttpResponse(null, { status: 404 })
      )
    );

    // No cache pre-seeding — the component makes a real (MSW-intercepted)
    // fetch call so this test exercises the full request → error → UI path.
    renderWithProviders(<DemandaDetail />, {
      initialPath: "/demandas/nonexistent-id",
    });

    await screen.findByText(/demanda não encontrada/i, {}, { timeout: 5000 });
  });
});
