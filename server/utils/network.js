const MTN_PREFIXES = ["024", "025", "053", "054", "055", "059"];
const TELECEL_PREFIXES = ["020", "050"];
const AIRTELTIGO_PREFIXES = ["026", "027", "056", "057"];

export function detectNetwork(msisdn) {
  const prefix = String(msisdn ?? "").slice(0, 3);
  if (MTN_PREFIXES.includes(prefix)) return "MTN";
  if (TELECEL_PREFIXES.includes(prefix)) return "Telecel";
  if (AIRTELTIGO_PREFIXES.includes(prefix)) return "AirtelTigo";
  return null;
}