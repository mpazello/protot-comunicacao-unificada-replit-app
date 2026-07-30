/**
 * Integration test: Demanda detail page
 *
 * Verifies that when the React Query cache holds a Demanda shaped exactly like
 * the OpenAPI spec schema, the detail page renders the correct field values.
 *
 * Why pre-seed before render:
 *   React Query v5 observer subscriptions and React 18 concurrent rendering
 *   can make post-render setQueryData unreliable in tests.  Pre-seeding the
 *   QueryClient before the component mounts guarantees the component sees
 *   data on its very first render pass.
 *
 * Spec-contract enforcement:
 *   `mockDemanda` in fixtures.ts is annotated with the generated `Demanda`
 *   TypeScript type.  If the spec renames or removes a required field the
 *   regenerated type causes a compile error — catching the mismatch before a
 *   broken build reaches production.
 */
import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw-server";
import { getGetDemandaQueryKey } from "@workspace/api-client-react";
import { renderWithProviders } from "../test/render-utils";
import { mockDemanda } from "../test/fixtures";
import DemandaDetail from "../pages/demanda-detail";

/** Build a QueryClient pre-seeded with the demanda the detail page will display. */
function buildSeededClient(demandaId: string) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
  // useGetDemanda(id) → key ['/api/demandas/<id>']
  qc.setQueryData(getGetDemandaQueryKey(demandaId), mockDemanda);
  return qc;
}

describe("Demanda detail page", () => {
  it("renders required Demanda fields from the spec", () => {
    renderWithProviders(<DemandaDetail />, {
      initialPath: `/demandas/${mockDemanda.id}`,
      queryClient: buildSeededClient(mockDemanda.id),
    });

    // Required spec fields: title, author, entity, summary, status.
    expect(screen.getByText(mockDemanda.title)).toBeInTheDocument();
    expect(screen.getByText(mockDemanda.author)).toBeInTheDocument();
    expect(screen.getByText(mockDemanda.entity)).toBeInTheDocument();
    expect(screen.getByText(mockDemanda.summary)).toBeInTheDocument();
    expect(screen.getAllByText(mockDemanda.status).length).toBeGreaterThan(0);
  });

  it("displays the systemId field from the spec", () => {
    renderWithProviders(<DemandaDetail />, {
      initialPath: `/demandas/${mockDemanda.id}`,
      queryClient: buildSeededClient(mockDemanda.id),
    });

    // systemId is a required field in the Demanda spec schema.
    // The component renders it as "#<systemId>" (e.g. "#INT-001").
    expect(screen.getByText(`#${mockDemanda.systemId}`)).toBeInTheDocument();
  });

  it("shows a not-found message when the API returns 404", async () => {
    // Override the MSW handler to return 404 for this test.
    server.use(
      http.get("http://localhost/api/demandas/:id", () =>
        new HttpResponse(null, { status: 404 })
      )
    );

    // No cache pre-seeding — let the component make a real (MSW-intercepted)
    // fetch call so this test exercises the full request → error → UI path.
    renderWithProviders(<DemandaDetail />, {
      initialPath: "/demandas/nonexistent-id",
    });

    await screen.findByText(/demanda não encontrada/i, {}, { timeout: 5000 });
  });
});
