import { Router, type IRouter } from "express";
import { db, pendenciasTable, certidaoStatusTable } from "@workspace/db";
import {
  ListPendenciasResponse,
  GetCertidaoStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/pendencias", async (_req, res): Promise<void> => {
  const rows = await db.select().from(pendenciasTable).orderBy(pendenciasTable.id);
  res.json(ListPendenciasResponse.parse(rows));
});

router.get("/certidao", async (_req, res): Promise<void> => {
  const [status] = await db.select().from(certidaoStatusTable).limit(1);
  const pendencias = await db.select().from(pendenciasTable);

  res.json(
    GetCertidaoStatusResponse.parse({
      valid: status?.valid ?? pendencias.length === 0,
      validUntil: status?.validUntil ?? "N/A",
      statusLabel: status?.statusLabel ?? (pendencias.length === 0 ? "Apta" : "Inapta"),
      pendenciasCount: pendencias.length,
    }),
  );
});

export default router;
