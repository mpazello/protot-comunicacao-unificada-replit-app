/**
 * Integration tests: Informativos list and detail pages
 *
 * Verifies that when React Query's cache holds data shaped exactly like the
 * OpenAPI spec schemas, the Informativos components render the correct fields.
 *
 * Why pre-seed before render:
 *   React Query v5 observer subscriptions and React 18 concurrent rendering
 *   can make post-render setQueryData unreliable in tests.  Pre-seeding the
 *   QueryClient before the component mounts guarantees the component sees
 *   data on its very first render pass (no loading skeleton, no race).
 *
 * Spec-contract enforcement:
 *   `mockInformativo` in fixtures.ts is annotated with the generated
 *   `Informativo` TypeScript type.  If the spec renames or removes a required
 *   field the regenerated type causes a compile error — catching the mismatch
 *   before a broken build reaches production.
 */
import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw-server";
import {
  getListInformativosQueryKey,
  getGetInformativoQueryKey,
  getListReadLogsQueryKey,
} from "@workspace/api-client-react";
import { renderWithProviders } from "../test/render-utils";
import { mockInformativo } from "../test/fixtures";
import Informativos from "../pages/informativos";
import InformativoDetail from "../pages/informativo-detail";

// ── Helpers ──────────────────────────────────────────────────────────────────

function buildListClient() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
  // useListInformativos() called without params → key ['/api/informativos']
  qc.setQueryData(getListInformativosQueryKey(), [mockInformativo]);
  // useListReadLogs() → key ['/api/read-logs'] — seed empty to skip loading
  qc.setQueryData(getListReadLogsQueryKey(), []);
  return qc;
}

function buildDetailClient(id: string) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
  // useGetInformativo(id) → key ['/api/informativos/<id>']
  qc.setQueryData(getGetInformativoQueryKey(id), mockInformativo);
  return qc;
}

// ── Informativos list ─────────────────────────────────────────────────────────

describe("Informativos list page", () => {
  it("renders the informativo title from the spec", () => {
    renderWithProviders(<Informativos />, {
      initialPath: "/informativos",
      queryClient: buildListClient(),
    });

    // title is a required field in the Informativo spec schema.
    expect(screen.getByText(mockInformativo.title)).toBeInTheDocument();
  });

  it("renders the informativo category from the spec", () => {
    const { container } = renderWithProviders(<Informativos />, {
      initialPath: "/informativos",
      queryClient: buildListClient(),
    });

    // category is a required field in the Informativo spec schema.
    // It is rendered as an inline text node inside a larger <p> element, so
    // we verify via the container's text content rather than a full-element match.
    expect(container.textContent).toContain(mockInformativo.category);
  });

  it("renders an unread badge when the read field is false", () => {
    // mockInformativo.read === false, so the component should show a "Novo" badge.
    renderWithProviders(<Informativos />, {
      initialPath: "/informativos",
      queryClient: buildListClient(),
    });

    // The "Novo" badge is rendered for items where info.read === false.
    // read is a required field in the Informativo spec schema.
    expect(screen.getByText("Novo")).toBeInTheDocument();
  });
});

// ── Informativo detail ────────────────────────────────────────────────────────

describe("Informativo detail page", () => {
  it("renders the content field from the spec", () => {
    renderWithProviders(<InformativoDetail />, {
      initialPath: `/informativos/${mockInformativo.id}`,
      queryClient: buildDetailClient(mockInformativo.id),
    });

    // content is a required field in the Informativo spec schema.
    expect(screen.getByText(mockInformativo.content)).toBeInTheDocument();
  });

  it("renders the informativo title in the page header", () => {
    renderWithProviders(<InformativoDetail />, {
      initialPath: `/informativos/${mockInformativo.id}`,
      queryClient: buildDetailClient(mockInformativo.id),
    });

    // title is a required field in the Informativo spec schema.
    expect(screen.getAllByText(mockInformativo.title).length).toBeGreaterThan(0);
  });

  it("shows a not-found message when the API returns 404", async () => {
    server.use(
      http.get("http://localhost/api/informativos/:id", () =>
        new HttpResponse(null, { status: 404 })
      )
    );

    renderWithProviders(<InformativoDetail />, {
      initialPath: "/informativos/nonexistent-id",
    });

    await screen.findByText(/informativo não encontrado/i, {}, { timeout: 5000 });
  });
});
