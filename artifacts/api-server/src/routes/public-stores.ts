import { Router } from "express";
import { storeStorage, bannerStorage } from "../lib/storage.js";

const router = Router();

router.get("/stores", (_req, res) => {
  res.json(storeStorage.getAll());
});

router.get("/banners", (_req, res) => {
  const all = bannerStorage.getAll();
  res.json(all.filter((b) => b.active));
});

export default router;
