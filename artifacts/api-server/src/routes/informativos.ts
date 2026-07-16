import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import {
  ListInformativosQueryParams,
  ListInformativosResponse,
  GetInformativoParams,
  GetInformativoResponse,
  MarkInformativoReadParams,
  MarkInformativoReadResponse,
  MarkInformativoUnreadParams,
  MarkInformativoUnreadResponse,
  ToggleInformativoFavoriteParams,
  ToggleInformativoFavoriteResponse,
} from "@workspace/api-zod";
import { listXanoInformativos, getXanoInformativo } from "../lib/xano-informativos";
import {
  getReadIdSet,
  getFavoritedIdSet,
  markRead,
  unmarkRead,
  addFavorite,
  removeFavorite,
} from "../lib/xano-logs";

const router: IRouter = Router();

async function loadOverlays() {
  const [readIds, favoritedIds] = await Promise.all([
    getReadIdSet(),
    getFavoritedIdSet("informativo"),
  ]);
  return { readIds, favoritedIds };
}

router.get("/informativos", async (req, res): Promise<void> => {
  const query = ListInformativosQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { readIds, favoritedIds } = await loadOverlays();
  let informativos = await listXanoInformativos(readIds, favoritedIds);

  if (query.data.read !== undefined) informativos = informativos.filter((i) => i.read === query.data.read);
  if (query.data.system) informativos = informativos.filter((i) => i.system === query.data.system);
  if (query.data.isFavorite !== undefined) informativos = informativos.filter((i) => i.isFavorite === query.data.isFavorite);

  informativos = informativos.slice().sort((a, b) => b.date.localeCompare(a.date));

  res.json(ListInformativosResponse.parse(informativos));
});

router.get("/informativos/:id", async (req, res): Promise<void> => {
  const params = GetInformativoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { readIds, favoritedIds } = await loadOverlays();
  const informativo = await getXanoInformativo(params.data.id, readIds, favoritedIds);

  if (!informativo) {
    res.status(404).json({ error: "Informativo não encontrado" });
    return;
  }

  res.json(GetInformativoResponse.parse(informativo));
});

router.post("/informativos/:id/read", async (req, res): Promise<void> => {
  const params = MarkInformativoReadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { readIds, favoritedIds } = await loadOverlays();
  const existing = await getXanoInformativo(params.data.id, readIds, favoritedIds);

  if (!existing) {
    res.status(404).json({ error: "Informativo não encontrado" });
    return;
  }

  const [user] = await db.select().from(usersTable).limit(1);
  await markRead({
    infoId: existing.id,
    system: existing.system,
    systemId: existing.systemId,
    title: existing.title,
    userName: user?.name ?? "Usuário",
  });

  res.json(MarkInformativoReadResponse.parse({ ...existing, read: true }));
});

router.delete("/informativos/:id/read", async (req, res): Promise<void> => {
  const params = MarkInformativoUnreadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { readIds, favoritedIds } = await loadOverlays();
  const existing = await getXanoInformativo(params.data.id, readIds, favoritedIds);

  if (!existing) {
    res.status(404).json({ error: "Informativo não encontrado" });
    return;
  }

  await unmarkRead(existing.id);

  res.json(MarkInformativoUnreadResponse.parse({ ...existing, read: false }));
});

router.post("/informativos/:id/favorite", async (req, res): Promise<void> => {
  const params = ToggleInformativoFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { readIds, favoritedIds } = await loadOverlays();
  const existing = await getXanoInformativo(params.data.id, readIds, favoritedIds);

  if (!existing) {
    res.status(404).json({ error: "Informativo não encontrado" });
    return;
  }

  const nextFavorite = !existing.isFavorite;

  if (nextFavorite) {
    const [user] = await db.select().from(usersTable).limit(1);
    await addFavorite({
      infoId: existing.id,
      type: "informativo",
      system: existing.system,
      systemId: existing.systemId,
      title: existing.title,
      userName: user?.name ?? "Usuário",
    });
  } else {
    await removeFavorite(existing.id, "informativo");
  }

  res.json(ToggleInformativoFavoriteResponse.parse({ ...existing, isFavorite: nextFavorite }));
});

export default router;
