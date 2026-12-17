import { getWalletInfo, sendAdminSms } from "../services/datasika.js";
import { getBalance as getDataMartBalance } from "../services/datamart.js";
import { getSuppliers } from "../services/suppliers.js";

// Change the level with LOW_WALLET_GHS in Render's Environment settings.
const LIMIT = Number(process.env.LOW_WALLET_GHS) || 50;
const REMIND_AFTER_MS = 12 * 60 * 60 * 1000;
const lastAlert = {}; // kept in memory, so a server restart may send one repeat

async function check(name, getWallet) {
  const wallet = await getWallet();
  if (!wallet.ok) return console.error(`wallet check: could not read ${name} balance`);
  if (wallet.balance >= LIMIT) return delete lastAlert[name];
  if (Date.now() - (lastAlert[name] ?? 0) < REMIND_AFTER_MS) return;

  lastAlert[name] = Date.now();
  await sendAdminSms(`Low wallet: ${name} has GH${wallet.balance.toFixed(2)}, below GH${LIMIT}. Top up to avoid failed orders.`);
}

export async function checkWallets() {
  if ((process.env.DELIVERY_MODE ?? "").trim() !== "live") return;
  for (const [key, name, getWallet] of [["datasika", "Data Sika", getWalletInfo], ["datamart", "DataMart", getDataMartBalance]]) {
    try {
      if (!(await getSuppliers())[key]) continue;
      await check(name, getWallet);
    } catch (error) {
      console.error("wallet check failed:", name, error.message);
    }
  }
}
