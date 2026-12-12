import app from "./app.js";
import { reconcileOrders } from "./jobs/reconcile.js";
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
console.log("Delivery mode:", JSON.stringify(process.env.DELIVERY_MODE),
  process.env.DELIVERY_MODE === "live" ? "-> LIVE" : "-> MOCK");
setInterval(reconcileOrders, 30_000);