/**
 * Integration tests: Certidão page
 *
 * Verifies that when React Query's cache holds a CertidaoStatus shaped exactly
 * like the OpenAPI spec schema, the Certidão component renders the correct
 * field values.
 *
 * Why pre-seed before render:
 *   React Query v5 observer subscriptions and React 18 concurrent rendering
 *   can make post-render setQueryData unreliable in tests.  Pre-seeding the
 *   QueryClient before the component mounts guarantees the component sees
 *   data on its very first render pass (no loading skeleton, no race).
 *
 * Spec-contract enforcement:
 *   `mockCertidaoStatus` and `mockCertidaoStatusIrregular` in fixtures.ts are
 *   annotated with the generated `CertidaoStatus` TypeScript type.  If the
 *   spec renames or removes a required field the regenerated type causes a
 *   compile error — catching the mismatch before a broken build reaches
 *   production.
 */
import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import {
  getGetCertidaoStatusQueryKey,
  getListPendenciasQueryKey,
} from "@workspace/api-client-react";
import { renderWithProviders } from "../test/render-utils";
import { mockCertidaoStatus, mockCertidaoStatusIrregular } from "../test/fixtures";
import Certidao from "../pages/certidao";

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildSeededClient(
  status: typeof mockCertidaoStatus | typeof mockCertidaoStatusIrregular
) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
  // useGetCertidaoStatus() → key ['/api/certidao']
  qc.setQueryData(getGetCertidaoStatusQueryKey(), status);
  // useListPendencias()    → key ['/api/pendencias'] — seed empty to skip loading
  qc.setQueryData(getListPendenciasQueryKey(), []);
  return qc;
}

// ── Certidão page ─────────────────────────────────────────────────────────────

describe("Certidão page", () => {
  it("renders the statusLabel field from the spec (valid state)", () => {
    renderWithProviders(<Certidao />, {
      initialPath: "/certidao",
      queryClient: buildSeededClient(mockCertidaoStatus),
    });

    // statusLabel is a required field in the CertidaoStatus spec schema.
    expect(screen.getByText(mockCertidaoStatus.statusLabel)).toBeInTheDocument();
  });

  it("renders the pendenciasCount field from the spec (irregular state)", () => {
    renderWithProviders(<Certidao />, {
      initialPath: "/certidao",
      queryClient: buildSeededClient(mockCertidaoStatusIrregular),
    });

    // pendenciasCount is a required field in the CertidaoStatus spec schema.
    // The component shows it as "<count> pendências bloqueantes" when !valid.
    const count = mockCertidaoStatusIrregular.pendenciasCount;
    expect(
      screen.getByText(new RegExp(`${count}\\s+pendências bloqueantes`))
    ).toBeInTheDocument();
  });

  it("renders the statusLabel for an irregular certidão", () => {
    renderWithProviders(<Certidao />, {
      initialPath: "/certidao",
      queryClient: buildSeededClient(mockCertidaoStatusIrregular),
    });

    // statusLabel is a required field — verify the irregular label renders too.
    expect(
      screen.getByText(mockCertidaoStatusIrregular.statusLabel)
    ).toBeInTheDocument();
  });
});
