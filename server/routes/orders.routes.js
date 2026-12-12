import { Router } from "express";
import { createOrder,getOrder } from "../controller/orders.controller.js";

const router = Router();

router.post("/", createOrder);
router.get("/:reference", getOrder);
console.log("orders routes file loaded");
export default router;