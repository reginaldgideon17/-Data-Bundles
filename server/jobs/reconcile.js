import { listOpenOrders, abandonOldOrders } from "../models/orders.model.js";
import { refreshOrder } from "../services/fulfilment.js";

let running = false;

export async function reconcileOrders() {
  if (running) return;
  running = true;

  try {
    const orders = await listOpenOrders();

    for (const order of orders) {
      try {
        await refreshOrder(order);
      } catch (error) {
        console.error("reconcile failed for", order.reference, error.message);
      }
    }

    const abandoned = await abandonOldOrders();
    if (orders.length || abandoned) {
      console.log(`reconcile: checked ${orders.length}, abandoned ${abandoned}`);
    }
  }   catch (error) {
    console.error("reconcile run failed:", error.message);
  } finally {
    running = false;
  }
}