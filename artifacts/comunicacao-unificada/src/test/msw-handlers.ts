/**
 * MSW request handlers seeded from the OpenAPI spec shapes.
 *
 * Every handler returns a payload that satisfies the TypeScript type generated
 * from the spec.  When a spec field is renamed the generated type changes, so
 * any import of that type here will produce a compile error — catching the
 * mismatch before a broken build reaches production.
 */
import { http, HttpResponse } from "msw";
import {
  mockUser,
  mockDemanda,
  mockDemandaVencida,
  mockInformativo,
  mockDashboardSummary,
  mockCertidaoStatus,
  mockHealthStatus,
} from "./fixtures";

const BASE = "http://localhost";

export const handlers = [
  // ── Health ───────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/healthz`, () => HttpResponse.json(mockHealthStatus)),

  // ── Auth ─────────────────────────────────────────────────────────────────
  http.post(`${BASE}/api/auth/login`, () => HttpResponse.json(mockUser)),
  http.post(`${BASE}/api/auth/logout`, () => new HttpResponse(null, { status: 204 })),
  http.get(`${BASE}/api/auth/me`, () => HttpResponse.json(mockUser)),

  // ── Demandas ─────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/demandas`, () =>
    HttpResponse.json([mockDemanda, mockDemandaVencida])
  ),
  http.get(`${BASE}/api/demandas/:id`, ({ params }) => {
    const fixtures: Record<string, typeof mockDemanda> = {
      [mockDemanda.id]: mockDemanda,
      [mockDemandaVencida.id]: mockDemandaVencida,
    };
    const found = fixtures[params.id as string];
    if (!found) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(found);
  }),
  http.post(`${BASE}/api/demandas/:id/favorite`, ({ params }) => {
    const id = params.id as string;
    if (id === mockDemanda.id) {
      return HttpResponse.json({ ...mockDemanda, favorited: !mockDemanda.favorited });
    }
    return new HttpResponse(null, { status: 404 });
  }),

  // ── Informativos ─────────────────────────────────────────────────────────
  http.get(`${BASE}/api/informativos`, () =>
    HttpResponse.json([mockInformativo])
  ),
  http.get(`${BASE}/api/informativos/:id`, ({ params }) => {
    if (params.id === mockInformativo.id) return HttpResponse.json(mockInformativo);
    return new HttpResponse(null, { status: 404 });
  }),
  // Mark as read (POST) and unread (DELETE) — both return the updated Informativo.
  http.post(`${BASE}/api/informativos/:id/read`, ({ params }) => {
    if (params.id === mockInformativo.id)
      return HttpResponse.json({ ...mockInformativo, read: true });
    return new HttpResponse(null, { status: 404 });
  }),
  http.delete(`${BASE}/api/informativos/:id/read`, ({ params }) => {
    if (params.id === mockInformativo.id)
      return HttpResponse.json({ ...mockInformativo, read: false });
    return new HttpResponse(null, { status: 404 });
  }),
  http.post(`${BASE}/api/informativos/:id/favorite`, ({ params }) => {
    if (params.id === mockInformativo.id)
      return HttpResponse.json({ ...mockInformativo, isFavorite: !mockInformativo.isFavorite });
    return new HttpResponse(null, { status: 404 });
  }),

  // ── Calendar events ───────────────────────────────────────────────────────
  http.get(`${BASE}/api/calendar-events`, () => HttpResponse.json([])),

  // ── Certidão ─────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/certidao`, () => HttpResponse.json(mockCertidaoStatus)),
  http.get(`${BASE}/api/pendencias`, () => HttpResponse.json([])),

  // ── Dashboard ────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/dashboard/summary`, () =>
    HttpResponse.json(mockDashboardSummary)
  ),

  // ── Logs ─────────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/read-logs`, () => HttpResponse.json([])),
  http.get(`${BASE}/api/favorite-logs`, () => HttpResponse.json([])),
];
