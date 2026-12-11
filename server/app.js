import express from "express";
import bundlesRoutes from "./routes/bundles.routes.js";

const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/bundles", bundlesRoutes);

export default app;