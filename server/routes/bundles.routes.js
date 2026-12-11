import { Router } from "express";
import { listBundles } from "../controller/bundles.controller.js";

const router = Router();

router.get("/", listBundles);

export default router;