import { Router, type IRouter } from "express";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";
import { listIntegraDemandas } from "../lib/integra";
import { listXanoInformativos } from "../lib/xano-informativos";
import { getFavoritedIdSet, getReadIdSet } from "../lib/xano-logs";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [demandaFavoriteIds, informativoFavoriteIds, readIds] = await Promise.all([
    getFavoritedIdSet("demanda"),
    getFavoritedIdSet("informativo"),
    getReadIdSet(),
  ]);

  const [demandas, informativos] = await Promise.all([
    listIntegraDemandas(demandaFavoriteIds),
    listXanoInformativos(readIds, informativoFavoriteIds),
  ]);

  const pending = demandas.filter((d) => d.status === "Pendente").length;
  const expired = demandas.filter((d) => d.status === "Vencida").length;
  const active = demandas.filter((d) => d.status === "Atrasada").length;
  const unread = informativos.filter((i) => !i.read).length;

  res.json(
    GetDashboardSummaryResponse.parse({
      pendingDemandas: pending,
      expiredDemandas: expired,
      unreadInformativos: unread,
      activeFiscalizacoes: active,
    }),
  );
});

export default router;
