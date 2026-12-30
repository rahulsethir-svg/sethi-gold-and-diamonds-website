
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const logger = require("firebase-functions/logger");
admin.initializeApp();
const db = admin.firestore();
const METAL_RATE_API_KEY = defineSecret("METAL_RATE_API_KEY");

/**
 * Provider adapter TODO:
 * Replace this handler with the contract of your chosen metal-rate provider.
 * Keep the provider key in Secret Manager. Never expose it in browser code.
 * Normalize provider output to INR per gram for 24K gold and 999 silver,
 * then derive other purities only using an owner-approved business formula.
 */
exports.refreshMetalRates = onRequest({ secrets: [METAL_RATE_API_KEY], cors: false }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("POST required");
  const expected = process.env.RATE_REFRESH_TOKEN;
  if (!expected || req.get("x-rate-refresh-token") !== expected) return res.status(401).send("Unauthorized");
  if (!METAL_RATE_API_KEY.value()) return res.status(503).send("Rate provider key is not configured");
  // Intentionally fail closed until a provider is selected and its API response is mapped.
  logger.warn("Rate provider adapter is not configured. No rate was published.");
  return res.status(501).json({ error: "Configure a provider-specific API adapter before enabling automatic rates." });
});

exports.health = onRequest((req, res) => res.json({ ok: true, service: "sethi-gold-diamonds" }));
