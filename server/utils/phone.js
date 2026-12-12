export function normalizePhone(input) {
  // Ensure we always work with a string
  let value = String(input ?? "");

  // Remove spaces and dashes
  value = value.replace(/[\s-]/g, "");

  // Handle +233 → 0
  if (value.startsWith("+233")) {
    value = "0" + value.slice(4);
  }

  // Handle 233 → 0, but only when the total length is 12
  // (meaning the user typed something like "233241234567")
  if (value.startsWith("233") && value.length === 12) {
    value = "0" + value.slice(3);
  }

  // Final validation: must be exactly 10 digits, starting with 0
  if (!/^0\d{9}$/.test(value)) {
    return null;
  }

  return value;
}