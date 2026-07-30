/**
 * Integration test: Login flow
 *
 * Verifies that:
 * - The login form renders CPF and password fields.
 * - Submitting valid credentials calls POST /api/auth/login with the correct
 *   body shape (as defined in the OpenAPI spec LoginInput schema).
 * - A 401 error from the API keeps the form visible (no redirect).
 *
 * The MSW handler returns a `User` object typed against the generated schema,
 * so any spec rename that makes the handler fail to compile is caught here
 * before the broken shape reaches the real frontend.
 */
import { describe, it, expect } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../test/msw-server";
import { renderWithProviders } from "../test/render-utils";
import Login from "../pages/login";

describe("Login page", () => {
  it("renders CPF and password fields and a submit button", () => {
    renderWithProviders(<Login />, { initialPath: "/login" });

    expect(screen.getByLabelText(/cpf/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    // Match by data-testid set on the button in login.tsx
    expect(screen.getByTestId("button-submit-login")).toBeInTheDocument();
  });

  it("submits credentials to POST /api/auth/login and succeeds", async () => {
    const user = userEvent.setup();
    let capturedBody: unknown;

    // Override the default handler to capture the request body.
    server.use(
      http.post("http://localhost/api/auth/login", async ({ request }) => {
        capturedBody = await request.json();
        const { mockUser } = await import("../test/fixtures");
        return HttpResponse.json(mockUser);
      })
    );

    renderWithProviders(<Login />, { initialPath: "/login" });

    await user.type(screen.getByLabelText(/cpf/i), "12345678901");
    await user.type(screen.getByLabelText(/senha/i), "senha123");
    await user.click(screen.getByTestId("button-submit-login"));

    await waitFor(
      () => {
        expect(capturedBody).toBeDefined();
      },
      { timeout: 5000 }
    );

    // The request body must match the LoginInput schema: { cpf, password }
    expect(capturedBody).toEqual({ cpf: "12345678901", password: "senha123" });
  });

  it("keeps the form visible when credentials are invalid (401)", async () => {
    const user = userEvent.setup();

    // Override to return 401 for this test only.
    server.use(
      http.post("http://localhost/api/auth/login", () =>
        HttpResponse.json({ error: "Credenciais inválidas" }, { status: 401 })
      )
    );

    renderWithProviders(<Login />, { initialPath: "/login" });

    await user.type(screen.getByLabelText(/cpf/i), "00000000000");
    await user.type(screen.getByLabelText(/senha/i), "wrong");
    await user.click(screen.getByTestId("button-submit-login"));

    // The submit button should still be in the document (no full-page redirect).
    await waitFor(
      () => {
        expect(screen.getByTestId("button-submit-login")).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
  });
});
