import express from "express";
import bundlesRoutes from "./routes/bundles.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { paystackWebhook } from "./controller/webhooks.controller.js";
import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
const app = express();
//Checking request method and url
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});
app.set("trust proxy", 1);   // Render sits behind a proxy; without this everyone looks like one visitor
app.use(helmet());           // safer default HTTP headers

const createOrderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,  // 10 minutes
  limit: 20,                 // 20 order attempts per visitor per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again in a few minutes." },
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

app.post("/api/orders", createOrderLimiter);
app.use("/api/orders", ordersRoutes);
app.use("/api/bundles", bundlesRoutes);
app.use("/api/admin", adminRoutes);

export default app;