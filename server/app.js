import express from "express";
import bundlesRoutes from "./routes/bundles.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import { paystackWebhook } from "./controller/webhooks.controller.js";
import cors from "cors";
const app = express();
//Checking request method and url
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174", "https://rae-bundles.vercel.app"] }));


app.post(
  "/api/webhooks/paystack",
  express.raw({ type: "application/json" }),
  paystackWebhook
);

app.use(express.json()); // already there, must stay BELOW the webhook route
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});
//Routes
app.use("/api/orders", ordersRoutes);
app.use("/api/bundles", bundlesRoutes);

export default app;