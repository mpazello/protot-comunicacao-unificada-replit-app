import type { RequestHandler } from "express";

/**
 * Express middleware that rejects unauthenticated requests with 401.
 * Apply this after the auth router so that /auth/* routes remain public.
 */
export const requireAuth: RequestHandler = (req, res, next): void => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Não autenticado" });
    return;
  }
  next();
};
