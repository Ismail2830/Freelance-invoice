import { Prisma } from "@/generated/prisma/client";

export type Money = InstanceType<typeof Prisma.Decimal>;

export function toDecimal(value: string | number | Money): Money {
  return new Prisma.Decimal(value);
}

export function computeLineAmounts(
  quantity: string | number,
  unitPrice: string | number,
  taxRatePercent: string | number | null,
) {
  const qty = toDecimal(quantity);
  const price = toDecimal(unitPrice);
  const lineSubtotal = qty.mul(price);
  const rate = taxRatePercent ? toDecimal(taxRatePercent) : toDecimal(0);
  const lineTaxAmount = lineSubtotal.mul(rate).div(100);
  const lineTotal = lineSubtotal.plus(lineTaxAmount);

  return { lineSubtotal, lineTaxAmount, lineTotal };
}

export function sumDecimals(values: (string | number | Money)[]): Money {
  return values.reduce<Money>(
    (acc, value) => acc.plus(toDecimal(value)),
    toDecimal(0),
  );
}

export function formatMoney(value: string | number | Money): string {
  return toDecimal(value).toFixed(2);
}
