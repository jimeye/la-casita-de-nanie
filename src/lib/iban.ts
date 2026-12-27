const clean = (iban: string) => iban.replace(/\s+/g, "").toUpperCase();

/** Vérifie la clé de contrôle (modulo 97) : une faute de frappe est détectée. */
export function isValidIban(input: string) {
  const iban = clean(input);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}

export const formatIban = (iban: string) => clean(iban).replace(/(.{4})(?=.)/g, "$1 ");
