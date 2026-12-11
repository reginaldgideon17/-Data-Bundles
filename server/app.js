import express from "express";
import bundlesRoutes from "./routes/bundles.routes.js";
import cors from "cors";
const app = express();
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/bundles", bundlesRoutes);

export default app;