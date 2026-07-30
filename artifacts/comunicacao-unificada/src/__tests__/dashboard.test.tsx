/**
 * Integration test: Dashboard page
 *
 * Verifies that when React Query's cache holds data shaped exactly like the
 * OpenAPI spec schemas, the Dashboard component renders the correct values.
 *
 * Why pre-seed before render:
 *   React Query v5 observer subscriptions and React 18 concurrent rendering
 *   can make post-render setQueryData unreliable in tests.  Pre-seeding the
 *   QueryClient before the component mounts guarantees the component sees
 *   data on its very first render pass (no loading skeleton, no race).
 *
 * Spec-contract enforcement:
 *   Fixtures in fixtures.ts are annotated with the TypeScript types generated
 *   from the OpenAPI spec (e.g. `DashboardSummary`, `Demanda`, `Informativo`).
 *   If the spec renames or removes a required field, the codegen regenerates
 *   the types and the fixture annotation here fails to compile — catching the
 *   mismatch before a broken build reaches production.
 */
import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import {
  getGetDashboardSummaryQueryKey,
  getListDemandasQueryKey,
  getListInformativosQueryKey,
  getGetCertidaoStatusQueryKey,
} from "@workspace/api-client-react";
import { renderWithProviders } from "../test/render-utils";
import {
  mockDashboardSummary,
  mockDemanda,
  mockDemandaVencida,
  mockInformativo,
  mockCertidaoStatus,
} from "../test/fixtures";
import Dashboard from "../pages/dashboard";

/** Build a QueryClient pre-seeded with all the data the Dashboard queries need. */
function buildSeededClient() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
  // useGetDashboardSummary()          → key ['/api/dashboard/summary']
  qc.setQueryData(getGetDashboardSummaryQueryKey(), mockDashboardSummary);
  // useListDemandas({})               → key ['/api/demandas', {}]
  qc.setQueryData(getListDemandasQueryKey({}), [mockDemanda, mockDemandaVencida]);
  // useListInformativos({})           → key ['/api/informativos', {}]
  qc.setQueryData(getListInformativosQueryKey({}), [mockInformativo]);
  // useGetCertidaoStatus()            → key ['/api/certidao']
  qc.setQueryData(getGetCertidaoStatusQueryKey(), mockCertidaoStatus);
  return qc;
}

describe("Dashboard page", () => {
  it("renders stat cards with counts from DashboardSummary", () => {
    renderWithProviders(<Dashboard />, {
      initialPath: "/",
      queryClient: buildSeededClient(),
    });

    // Each value comes from a spec-required field (DashboardSummary schema).
    expect(
      screen.getByText(String(mockDashboardSummary.pendingDemandas))
    ).toBeInTheDocument();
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

  it("renders a recent demanda title and status from the Demanda list", () => {
    renderWithProviders(<Dashboard />, {
      initialPath: "/",
      queryClient: buildSeededClient(),
    });

    // title and status are required fields in the Demanda spec schema.
    expect(screen.getByText(mockDemanda.title)).toBeInTheDocument();
    expect(screen.getAllByText(mockDemanda.status).length).toBeGreaterThan(0);
  });

  it("renders a recent informativo title from the Informativo list", () => {
    renderWithProviders(<Dashboard />, {
      initialPath: "/",
      queryClient: buildSeededClient(),
    });

    // title is a required field in the Informativo spec schema.
    expect(screen.getByText(mockInformativo.title)).toBeInTheDocument();
  });
});
