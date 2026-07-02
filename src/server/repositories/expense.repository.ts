import "server-only";
import { prisma } from "@/server/db/prisma";
import { computeLineAmounts } from "@/lib/money";
import type { ExpenseInput } from "@/lib/validations/expense";

export function listExpenses(organizationId: string) {
  return prisma.expense.findMany({
    where: { organizationId },
    include: {
      category: { select: { name: true } },
      client: { select: { displayName: true } },
    },
    orderBy: [{ expenseDate: "desc" }],
  });
}

export async function getExpenseFormOptions(organizationId: string) {
  const [categories, clients, taxRates] = await Promise.all([
    prisma.expenseCategory.findMany({
      where: { organizationId, isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.client.findMany({
      where: { organizationId, isActive: true },
      select: { id: true, displayName: true },
      orderBy: { displayName: "asc" },
    }),
    prisma.taxRate.findMany({
      where: { organizationId, isActive: true },
      select: { id: true, name: true, rate: true, isExempt: true },
      orderBy: { rate: "desc" },
    }),
  ]);

  return {
    categories,
    clients,
    taxRates: taxRates.map((rate) => ({ ...rate, rate: rate.rate.toString() })),
  };
}

export function getExpenseById(organizationId: string, expenseId: string) {
  return prisma.expense.findFirst({
    where: { id: expenseId, organizationId },
    include: { category: true, client: true, taxRate: true },
  });
}

async function computeAmounts(organizationId: string, input: ExpenseInput) {
  const taxRate = input.taxRateId
    ? await prisma.taxRate.findFirst({
        where: { id: input.taxRateId, organizationId },
      })
    : null;

  const ratePercent = taxRate && !taxRate.isExempt ? taxRate.rate.toString() : 0;
  const { lineSubtotal, lineTaxAmount, lineTotal } = computeLineAmounts(
    1,
    input.amount,
    ratePercent,
  );

  return { amount: lineSubtotal, taxAmount: lineTaxAmount, totalAmount: lineTotal };
}

export async function createExpense(organizationId: string, input: ExpenseInput) {
  const { amount, taxAmount, totalAmount } = await computeAmounts(
    organizationId,
    input,
  );

  return prisma.expense.create({
    data: {
      organizationId,
      categoryId: input.categoryId || null,
      clientId: input.clientId || null,
      vendorName: input.vendorName,
      description: input.description || null,
      expenseDate: new Date(input.expenseDate),
      currency: input.currency.toUpperCase(),
      amount,
      taxRateId: input.taxRateId || null,
      taxAmount,
      totalAmount,
      paymentMethod: input.paymentMethod,
      isBillable: input.isBillable ?? false,
      receiptUrl: input.receiptUrl || null,
      notes: input.notes || null,
    },
  });
}

export async function updateExpense(
  organizationId: string,
  expenseId: string,
  input: ExpenseInput,
) {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, organizationId },
    select: { id: true },
  });
  if (!expense) return null;

  const { amount, taxAmount, totalAmount } = await computeAmounts(
    organizationId,
    input,
  );

  return prisma.expense.update({
    where: { id: expense.id },
    data: {
      categoryId: input.categoryId || null,
      clientId: input.clientId || null,
      vendorName: input.vendorName,
      description: input.description || null,
      expenseDate: new Date(input.expenseDate),
      currency: input.currency.toUpperCase(),
      amount,
      taxRateId: input.taxRateId || null,
      taxAmount,
      totalAmount,
      paymentMethod: input.paymentMethod,
      isBillable: input.isBillable ?? false,
      receiptUrl: input.receiptUrl || null,
      notes: input.notes || null,
    },
  });
}

export async function deleteExpense(organizationId: string, expenseId: string) {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, organizationId },
    select: { id: true },
  });
  if (!expense) return null;

  await prisma.expense.delete({ where: { id: expense.id } });
  return true;
}
