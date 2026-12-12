import app from "./app.js";
import { reconcileOrders } from "./jobs/reconcile.js";
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
setInterval(reconcileOrders, 30_000);