import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import contactRouter from "./contact.js";
import publicStoresRouter from "./public-stores.js";
import publicRecipesRouter from "./public-recipes.js";
import newsletterRouter from "./newsletter.js";
import adminRouter from "./admin.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contactRouter);
router.use(publicStoresRouter);
router.use(publicRecipesRouter);
router.use(newsletterRouter);
router.use("/admin", adminRouter);

export default router;
