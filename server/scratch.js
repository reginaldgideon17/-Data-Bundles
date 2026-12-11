import { getActiveBundles } from "./models/bundles.model.js";
import pool from "./config/db.js";

console.log(await getActiveBundles());
await pool.end();