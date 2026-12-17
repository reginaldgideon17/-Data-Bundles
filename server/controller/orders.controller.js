import { getBundleById } from "../models/bundles.model.js";
import { refreshOrder } from "../services/fulfilment.js"
import { normalizePhone } from "../utils/phone.js";
import { newReference } from "../utils/reference.js";
import { checkEligibility } from "../services/datasika.js";
import { verifyNumber } from "../services/datamart.js";
import { getSuppliers } from "../services/suppliers.js";
import { detectNetwork } from "../utils/network.js";
import { getOrderByReference, insertOrder, markPaid } from "../models/orders.model.js";
import { initializeTransaction, verifyTransaction } from "../services/paystack.js";


const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createOrder(req, res) {
  try {
    const { bundle_id, phone, name } = req.body ?? {};

    const msisdn = normalizePhone(phone);
    if (!msisdn) {
      return res.status(400).json({ message: "Enter a valid Ghanaian phone number, e.g. 024 000 0000." });
    }

    if (typeof bundle_id !== "string" || !UUID_RE.test(bundle_id)) {
      return res.status(400).json({ message: "Invalid bundle." });
    }

    const bundle = await getBundleById(bundle_id);
    if (!bundle) {
      return res.status(404).json({ message: "That bundle isn't available." });
    }

    // Catch an obvious network mismatch before even asking Data Sika —
    // e.g. customer picked an MTN bundle but typed a Telecel/AirtelTigo number.
    const detected = detectNetwork(msisdn);
    if (detected && detected !== bundle.network) {
      return res.status(422).json({
        message: `That number looks like a ${detected} number, not ${bundle.network}. Please choose a ${detected} bundle instead, or double check the number.`,
      });
    }

    const suppliers = await getSuppliers();
    const viaSika = suppliers.datasika && bundle.datasika_product_id;

    // MTN numbers Data Sika can't serve yet must be stopped BEFORE payment
    if (bundle.network === "MTN" && !viaSika) {
      const verify = await verifyNumber(msisdn);
      if (!verify.ok) {
        return res.status(503).json({
          message: verify.busy
            ? "We couldn't check that number right now — our checker is busy. Please try again in a few minutes."
            : "We couldn't check that number right now. Please try again in a minute.",
        });
      }
      if (!verify.servable) {
        return res.status(422).json({ message: verify.message || "This MTN number can't receive data through us yet. Please try a different number." });
      }
    } else if (bundle.network === "MTN") {
      const check = await checkEligibility(msisdn);
      if (!check.ok) {
        return res.status(503).json({ message: "We couldn't check that number right now. Please try again in a minute." });
      }
      // Data Sika can't serve it: allow the order only if DataMart can, without selling at a loss.
      // Delivery then falls back to DataMart on its own.
      let dataMartCanServe = false;
      let dataMartBusy = false;
      if (!check.canOrder && suppliers.datamart && bundle.size_gb && bundle.datamart_cost && Number(bundle.datamart_cost) < bundle.price) {
        const verify = await verifyNumber(msisdn);
        if (verify.ok) {
          dataMartCanServe = verify.servable;
        } else if (verify.busy) {
          dataMartBusy = true;
        }
      }
      if (!check.canOrder && !dataMartCanServe) {
        if (dataMartBusy) {
          // We genuinely don't know yet — don't tell the customer the number is bad when it might not be.
          return res.status(503).json({
            message: "This number needs an extra check that's busy right now. Please try again in a few minutes.",
          });
        }
        return res.status(422).json({
          message: "This MTN number can't receive data through us yet. This often affects new or recently re-registered SIMs. Please try a different number.",
        });
      }
    }
    const cleanName = typeof name === "string" && name.trim() ? name.trim().slice(0, 80) : null;

     const order = await insertOrder({
      reference: newReference(),
      bundleId: bundle.id,
      network: bundle.network,
      bundleLabel: bundle.size_label,
      bundleSizeGb: bundle.size_gb,
      amount: bundle.price,
      phone: msisdn,
      name: cleanName,
      datasikaProductId: bundle.datasika_product_id,
    });

        const authorizationUrl = await initializeTransaction({
      email: `${msisdn}@${process.env.CUSTOMER_EMAIL_DOMAIN ?? "example.com"}`,
      amount: bundle.price,
      reference: order.reference,
      callbackUrl: `${process.env.FRONTEND_URL}/order-status?ref=${order.reference}`,
    });

    res.status(201).json({ reference: order.reference, authorization_url: authorizationUrl });
  } catch (error) {
    console.error("createOrder failed:", error.message);
    res.status(500).json({ message: "Could not create your order. Please try again." });
  }
}

function toPublic(order) {
  return {
    reference: order.reference,
    network: order.network,
    bundle: order.bundle_label,
    amount: order.amount,
    phone: `${order.phone.slice(0, 3)} ••• ${order.phone.slice(-4)}`,
    status: order.status,
    created_at: order.created_at,
  };
}

export async function getOrder(req, res) {
  try {
    const reference = String(req.params.reference).trim().toUpperCase();
    let order = await getOrderByReference(reference);
    if (!order) {
      return res.status(404).json({ message: "We couldn't find that order." });
    }
order = await refreshOrder(order)

    res.json({ order: toPublic(order) });
  } catch (error) {
    console.error("getOrder failed:", error.message);
    res.status(500).json({ message: "Could not load your order." });
  }
}