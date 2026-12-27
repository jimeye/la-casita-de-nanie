import { adminRoute } from "@/lib/admin-route";
import { getSettings, setSettings } from "@/lib/data";
import { hasDatabase } from "@/lib/db";
import { isEmailEnabled } from "@/lib/email";
import { configuredMethods } from "@/lib/payment-methods";
import { settingsSchema } from "@/lib/validation";

export const GET = adminRoute(async () => ({
  settings: await getSettings(),
  configured: configuredMethods(),
  database: hasDatabase(),
  email: isEmailEnabled(),
  stripeWebhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
}));

export const PUT = adminRoute(async (req) => setSettings(settingsSchema.parse(await req.json())));
