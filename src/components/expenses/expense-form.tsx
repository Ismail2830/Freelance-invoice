"use client";

import { useActionState, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { upsertExpense } from "@/actions/expenses";
import { uploadExpenseReceiptAction } from "@/actions/expense-receipts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Paperclip } from "lucide-react";

const NONE_VALUE = "__none__";

export type ExpenseCategoryOption = { id: string; name: string };
export type ExpenseClientOption = { id: string; displayName: string };
export type ExpenseTaxRateOption = {
  id: string;
  name: string;
  rate: string;
  isExempt: boolean;
};

export type ExpenseFormValues = {
  id: string;
  vendorName: string;
  description: string;
  categoryId: string;
  clientId: string;
  expenseDate: string;
  currency: string;
  amount: string;
  taxRateId: string;
  paymentMethod: string;
  isBillable: boolean;
  receiptUrl: string;
  notes: string;
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ExpenseForm({
  expense,
  categories,
  clients,
  taxRates,
}: {
  expense?: ExpenseFormValues;
  categories: ExpenseCategoryOption[];
  clients: ExpenseClientOption[];
  taxRates: ExpenseTaxRateOption[];
}) {
  const t = useTranslations("expenses.form");
  const [state, formAction, isPending] = useActionState(upsertExpense, undefined);

  const [categoryId, setCategoryId] = useState(expense?.categoryId ?? "");
  const [clientId, setClientId] = useState(expense?.clientId ?? "");
  const [taxRateId, setTaxRateId] = useState(expense?.taxRateId ?? "");
  const [paymentMethod, setPaymentMethod] = useState(
    expense?.paymentMethod ?? "CASH",
  );
  const [receiptUrl, setReceiptUrl] = useState(expense?.receiptUrl ?? "");
  const [isUploading, startUpload] = useTransition();
  const [uploadError, setUploadError] = useState("");

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    startUpload(async () => {
      const fd = new FormData();
      fd.set("file", file);
      const result = await uploadExpenseReceiptAction(fd);
      if (result.url) {
        setReceiptUrl(result.url);
      } else {
        setUploadError(result.error ?? t("uploadError"));
      }
    });
  }

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-6">
      {expense?.id && <input type="hidden" name="id" value={expense.id} />}
      <input type="hidden" name="receiptUrl" value={receiptUrl} />

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="vendorName">{t("vendorName")}</Label>
          <Input
            id="vendorName"
            name="vendorName"
            defaultValue={expense?.vendorName ?? ""}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="expenseDate">{t("expenseDate")}</Label>
          <Input
            id="expenseDate"
            name="expenseDate"
            type="date"
            defaultValue={expense?.expenseDate ?? todayIso()}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">{t("description")}</Label>
        <Input
          id="description"
          name="description"
          defaultValue={expense?.description ?? ""}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="categoryId">{t("category")}</Label>
          <input type="hidden" name="categoryId" value={categoryId} />
          <Select
            value={categoryId || NONE_VALUE}
            onValueChange={(value) =>
              setCategoryId(value === NONE_VALUE ? "" : value)
            }
          >
            <SelectTrigger id="categoryId">
              <SelectValue placeholder={t("none")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE_VALUE}>{t("none")}</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="paymentMethod">{t("paymentMethod")}</Label>
          <input type="hidden" name="paymentMethod" value={paymentMethod} />
          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger id="paymentMethod">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CASH">{t("method_.CASH")}</SelectItem>
              <SelectItem value="BANK_TRANSFER">
                {t("method_.BANK_TRANSFER")}
              </SelectItem>
              <SelectItem value="CHECK">{t("method_.CHECK")}</SelectItem>
              <SelectItem value="CARD">{t("method_.CARD")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="amount">{t("amount")}</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            defaultValue={expense?.amount ?? "0"}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="currency">{t("currency")}</Label>
          <Input
            id="currency"
            name="currency"
            maxLength={3}
            defaultValue={expense?.currency ?? "MAD"}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="taxRateId">{t("taxRate")}</Label>
        <input type="hidden" name="taxRateId" value={taxRateId} />
        <Select
          value={taxRateId || NONE_VALUE}
          onValueChange={(value) => setTaxRateId(value === NONE_VALUE ? "" : value)}
        >
          <SelectTrigger id="taxRateId">
            <SelectValue placeholder={t("none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE_VALUE}>{t("none")}</SelectItem>
            {taxRates.map((rate) => (
              <SelectItem key={rate.id} value={rate.id}>
                {rate.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isBillable"
          defaultChecked={expense?.isBillable ?? false}
          className="size-4"
        />
        {t("isBillable")}
      </label>

      <div className="flex flex-col gap-2">
        <Label htmlFor="clientId">{t("client")}</Label>
        <input type="hidden" name="clientId" value={clientId} />
        <Select
          value={clientId || NONE_VALUE}
          onValueChange={(value) => setClientId(value === NONE_VALUE ? "" : value)}
        >
          <SelectTrigger id="clientId">
            <SelectValue placeholder={t("none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE_VALUE}>{t("none")}</SelectItem>
            {clients.map((client) => (
              <SelectItem key={client.id} value={client.id}>
                {client.displayName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">{t("clientHint")}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="receiptFile">{t("receipt")}</Label>
        <div className="flex items-center gap-3">
          <Input
            id="receiptFile"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={onFileChange}
            disabled={isUploading}
          />
          {isUploading && (
            <span className="text-sm text-muted-foreground">{t("uploading")}</span>
          )}
        </div>
        {receiptUrl && !isUploading && (
          <a
            href={receiptUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-sm text-muted-foreground underline underline-offset-4"
          >
            <Paperclip className="size-3.5" />
            {t("viewReceipt")}
          </a>
        )}
        {uploadError && (
          <span className="text-sm text-destructive" role="alert">
            {uploadError}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="notes">{t("notes")}</Label>
        <textarea
          id="notes"
          name="notes"
          defaultValue={expense?.notes ?? ""}
          rows={3}
          className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending || isUploading}>
          {isPending ? t("saving") : t("save")}
        </Button>
        {state?.error && (
          <span className="text-sm text-destructive" role="alert">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
