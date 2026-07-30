/**
 * Integration test: Dashboard page
 *
 * Exercises the full path:
 *   MSW handler → customFetch → React Query → component render
 *
 * Tests render the Dashboard with a fresh (empty) QueryClient.  React Query
 * fetches data on mount; MSW intercepts each request and returns a fixture
 * payload typed against the generated OpenAPI schemas.  Assertions use
 * `findBy*` (async) so they wait for React Query to commit the response and
 * trigger a re-render before checking the DOM.
 *
 * Spec-contract enforcement:
 *   Fixtures in fixtures.ts are annotated with the TypeScript types generated
 *   from the OpenAPI spec (e.g. `DashboardSummary`, `Demanda`, `Informativo`).
 *   If the spec renames or removes a required field, the codegen regenerates
 *   the types and the fixture annotation here fails to compile — catching the
 *   mismatch before a broken build reaches production.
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
import { renderWithProviders } from "../test/render-utils";
import {
  mockDashboardSummary,
  mockDemanda,
  mockInformativo,
} from "../test/fixtures";
import Dashboard from "../pages/dashboard";

describe("Dashboard page", () => {
  it("renders stat cards with counts from DashboardSummary", async () => {
    renderWithProviders(<Dashboard />, { initialPath: "/" });

    // findByText waits (via act-wrapped waitFor) for React Query to fetch from
    // MSW and re-render the component with real data — no cache pre-seeding.
    await screen.findByText(String(mockDashboardSummary.pendingDemandas));

    // Once the first value is in the DOM the other counts are too.
    expect(
      screen.getByText(String(mockDashboardSummary.expiredDemandas))
    ).toBeInTheDocument();
    expect(
      screen.getByText(String(mockDashboardSummary.unreadInformativos))
    ).toBeInTheDocument();
    expect(
      screen.getByText(String(mockDashboardSummary.activeFiscalizacoes))
    ).toBeInTheDocument();
  });

  it("renders a recent demanda title and status from the Demanda list", async () => {
    renderWithProviders(<Dashboard />, { initialPath: "/" });

    // title and status are required fields in the Demanda spec schema.
    await screen.findByText(mockDemanda.title);
    expect(screen.getAllByText(mockDemanda.status).length).toBeGreaterThan(0);
  });

  it("renders a recent informativo title from the Informativo list", async () => {
    renderWithProviders(<Dashboard />, { initialPath: "/" });

    // title is a required field in the Informativo spec schema.
    await screen.findByText(mockInformativo.title);
  });
});
