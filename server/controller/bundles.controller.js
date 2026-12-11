import { getActiveBundles } from "../models/bundles.model.js";

export async function listBundles(req, res) {
  try {
    const bundles = await getActiveBundles();
    res.json({ bundles });
  } catch (error) {
    console.error("listBundles failed:", error.message);
    res.status(500).json({ message: "Could not load bundles." });
  }
}