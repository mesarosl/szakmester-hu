import { Router } from "express";
import { storeStorage, bannerStorage } from "../lib/storage.js";

const router = Router();

router.get("/stores", async (_req, res) => {
  res.json(await storeStorage.getAll());
});

router.get("/banners", async (_req, res) => {
  res.json(await bannerStorage.getActive());
});

export default router;
