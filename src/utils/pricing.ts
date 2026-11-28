export interface OrderItem {
  unitPrice: number;
  qty: number;
}

export interface OrderTotal {
  subtotal: number;
  discount: number;
  total: number;
}

type DiscountRule =
  | { kind: "percentage"; percent: number }
  | { kind: "flat"; amount: number };

const DISCOUNT_CODES: Record<string, DiscountRule> = {
  EARLY15: { kind: "percentage", percent: 15 },
  FEST100: { kind: "flat", amount: 100 },
};

/** Rounds to 2 decimal places, using the nearest-cent value of the float. */
function roundToCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function assertValidItem(item: OrderItem, index: number): void {
  if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
    throw new Error(
      `Invalid unitPrice at index ${index}: must be a non-negative finite number, got ${item.unitPrice}`,
    );
  }
  if (!Number.isFinite(item.qty) || item.qty < 0) {
    throw new Error(
      `Invalid qty at index ${index}: must be a non-negative finite number, got ${item.qty}`,
    );
  }
}

/**
 * Totals an order and applies an optional discount code.
 *
 * - `EARLY15` takes 15% off the subtotal.
 * - `FEST100` takes 100 off the subtotal, floored at 0.
 * - A missing or blank code applies no discount. Any other unknown code throws.
 * - Throws if any unit price or quantity is negative or not a finite number.
 * - `subtotal`, `discount` and `total` are rounded to 2 decimal places, and
 *   `total === subtotal - discount` holds after rounding.
 */
export function calculateOrderTotal(
  items: OrderItem[],
  discountCode?: string,
): OrderTotal {
  items.forEach(assertValidItem);

  const subtotal = roundToCents(
    items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
  );

  let discount = 0;
  const code = discountCode?.trim().toUpperCase();
  if (code) {
    const rule = DISCOUNT_CODES[code];
    if (!rule) {
      throw new Error(`Unknown discount code: ${discountCode}`);
    }
    discount =
      rule.kind === "percentage"
        ? roundToCents((subtotal * rule.percent) / 100)
        : Math.min(rule.amount, subtotal);
  }

  const total = roundToCents(subtotal - discount);

  return { subtotal, discount, total };
}
