/**
 * Sanity check: verifies that MSW intercepts native fetch calls in the
 * Vitest/jsdom environment.  If these pass, the MSW interceptor is working
 * correctly and test failures in component tests are a React/React-Query
 * issue.  If these fail, there is a fundamental interceptor setup problem.
 *
 * Uses global fetch directly (no React, no React Query) to keep the signal
 * clean.
 */
import { describe, it, expect } from "vitest";
import { mockDashboardSummary, mockDemanda, mockHealthStatus } from "../test/fixtures";

describe("MSW interceptor sanity", () => {
  it("intercepts GET /api/healthz", async () => {
    const res = await fetch("http://localhost/api/healthz");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual(mockHealthStatus);
  });

  it("intercepts GET /api/dashboard/summary", async () => {
    const res = await fetch("http://localhost/api/dashboard/summary");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual(mockDashboardSummary);
  });

  it("intercepts GET /api/demandas/:id for known id", async () => {
    const res = await fetch(`http://localhost/api/demandas/${mockDemanda.id}`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toMatchObject({ id: mockDemanda.id, title: mockDemanda.title });
  });

  it("returns 404 for unknown demanda id", async () => {
    const res = await fetch("http://localhost/api/demandas/nonexistent");
    expect(res.status).toBe(404);
  });

  it("response.text() (used by customFetch internally) works on MSW json response", async () => {
    const res = await fetch("http://localhost/api/dashboard/summary");
    // customFetch uses response.text() + JSON.parse, not response.json()
    const text = await res.text();
    expect(JSON.parse(text)).toEqual(mockDashboardSummary);
  });
});
