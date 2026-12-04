/** Importe máximo que admite la base de datos. */
const MAX_MONEY = 9_999_999_999.99;
export const MAX_QUANTITY = 1_000_000;

/** Acepta `12`, `12.5` o `12,50`. Devuelve `null` si no es un importe válido. */
export function parseMoney(text: string): number | null {
  const value = text.trim();
  if (!/^\d{1,10}([.,]\d{1,2})?$/.test(value)) return null;
  const amount = Number(value.replace(',', '.'));
  return amount <= MAX_MONEY ? amount : null;
}

/** Entero de 0 a `MAX_QUANTITY`. Devuelve `null` si no es válido. */
export function parseQuantity(text: string): number | null {
  const value = text.trim();
  return /^\d{1,7}$/.test(value) && Number(value) <= MAX_QUANTITY ? Number(value) : null;
}

/** Suma en centavos para no arrastrar errores de decimales. */
export function sumMoney(lines: readonly { amount: number; quantity: number }[]): number {
  return lines.reduce((total, line) => total + Math.round(line.amount * 100) * line.quantity, 0) / 100;
}
