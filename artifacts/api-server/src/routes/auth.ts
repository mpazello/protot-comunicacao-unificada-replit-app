import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { LoginBody, LoginResponse, GetCurrentUserResponse } from "@workspace/api-zod";

const router: IRouter = Router();

// Mock authentication: any non-empty CPF + password logs in as the seeded user.
router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(401).json({ error: "Credenciais inválidas" });
    return;
  }

  const [user] = await db.select().from(usersTable).limit(1);
  if (!user) {
    res.status(401).json({ error: "Credenciais inválidas" });
    return;
  }

  res.json(LoginResponse.parse(user));
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.sendStatus(204);
});

router.get("/auth/me", async (_req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).limit(1);
  if (!user) {
    res.status(401).json({ error: "Não autenticado" });
    return;
  }
  res.json(GetCurrentUserResponse.parse(user));
});

export default router;
