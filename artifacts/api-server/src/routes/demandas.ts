import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import {
  ListDemandasQueryParams,
  ListDemandasResponse,
  GetDemandaParams,
  GetDemandaResponse,
  ToggleDemandaFavoriteParams,
  ToggleDemandaFavoriteResponse,
} from "@workspace/api-zod";
import { listIntegraDemandas, getIntegraDemanda } from "../lib/integra";
import { getFavoritedIdSet, addFavorite, removeFavorite } from "../lib/xano-logs";

const router: IRouter = Router();

router.get("/demandas", async (req, res): Promise<void> => {
  const query = ListDemandasQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const favoritedIds = await getFavoritedIdSet("demanda");
  let demandas = await listIntegraDemandas(favoritedIds);

  if (query.data.status) demandas = demandas.filter((d) => d.status === query.data.status);
  if (query.data.system) demandas = demandas.filter((d) => d.system === query.data.system);
  if (query.data.favorited !== undefined) demandas = demandas.filter((d) => d.favorited === query.data.favorited);

  demandas = demandas.slice().sort((a, b) => a.deadline.localeCompare(b.deadline));

  res.json(ListDemandasResponse.parse(demandas));
});

router.get("/demandas/:id", async (req, res): Promise<void> => {
  const params = GetDemandaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const favoritedIds = await getFavoritedIdSet("demanda");
  const demanda = await getIntegraDemanda(params.data.id, favoritedIds);

  if (!demanda) {
    res.status(404).json({ error: "Demanda não encontrada" });
    return;
  }

  res.json(GetDemandaResponse.parse(demanda));
});

router.post("/demandas/:id/favorite", async (req, res): Promise<void> => {
  const params = ToggleDemandaFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const favoritedIds = await getFavoritedIdSet("demanda");
  const existing = await getIntegraDemanda(params.data.id, favoritedIds);

  if (!existing) {
    res.status(404).json({ error: "Demanda não encontrada" });
    return;
  }

  const nextFavorited = !existing.favorited;

  if (nextFavorited) {
    const [user] = await db.select().from(usersTable).limit(1);
    await addFavorite({
      infoId: existing.id,
      type: "demanda",
      system: existing.system,
      systemId: existing.systemId,
      title: existing.title,
      userName: user?.name ?? "Usuário",
    });
  } else {
    await removeFavorite(existing.id, "demanda");
  }

  res.json(ToggleDemandaFavoriteResponse.parse({ ...existing, favorited: nextFavorited }));
});

export default router;
