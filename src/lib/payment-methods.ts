import "server-only";
import { getSettings } from "./data";
import { hasDatabase } from "./db";
import { isEmailEnabled } from "./email";
import { isPaypalEnabled } from "./payments/paypal";
import { isRevolutEnabled } from "./payments/revolut";
import { isStripeEnabled } from "./payments/stripe";

export const configuredMethods = () => ({
  stripe: isStripeEnabled(),
  paypal: isPaypalEnabled(),
  revolut: isRevolutEnabled(),
});

/** Moyens proposés aux clients : clés présentes, activés dans l'admin, base de données et emails prêts. */
export async function availableMethods() {
  const settings = await getSettings();
  const configured = configuredMethods();
  const ready = hasDatabase() && isEmailEnabled();
  return {
    stripe: ready && configured.stripe && settings.stripeEnabled,
    paypal: ready && configured.paypal && settings.paypalEnabled,
    revolut: ready && configured.revolut && settings.revolutEnabled,
    transfer: ready && Boolean(settings.bank),
  };
}
