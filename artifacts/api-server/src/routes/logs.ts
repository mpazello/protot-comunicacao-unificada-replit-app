import { Router, type IRouter } from "express";
import { ListReadLogsResponse, ListFavoriteLogsResponse } from "@workspace/api-zod";
import { listReadLogs, listFavoriteLogs } from "../lib/xano-logs";

const router: IRouter = Router();

router.get("/read-logs", async (_req, res): Promise<void> => {
  const logs = await listReadLogs();
  res.json(
    ListReadLogsResponse.parse(
      logs.map((l) => ({
        id: String(l.id),
        infoId: String(l.info_id),
        system: l.system,
        systemId: l._id ?? "",
        title: l.title,
        date: "",
        readAt: l.created_at ? new Date(Number(l.created_at) || l.created_at).toISOString() : new Date().toISOString(),
        userName: l.user_name,
      })),
    ),
  );
});

router.get("/favorite-logs", async (_req, res): Promise<void> => {
  const logs = await listFavoriteLogs();
  res.json(
    ListFavoriteLogsResponse.parse(
      logs.map((f) => ({
        id: String(f.id),
        infoId: String(f.info_id),
        type: f.type,
        system: f.system,
        systemId: f._id ?? "",
        title: f.title,
        userName: f.user_name,
        date: null,
        favoritedAt: f.created_at ? new Date(Number(f.created_at) || f.created_at).toISOString() : new Date().toISOString(),
      })),
    ),
  );
});

export default router;
