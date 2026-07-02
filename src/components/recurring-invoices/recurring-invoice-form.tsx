"use client";

import { useActionState, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { upsertRecurringProfile } from "@/actions/recurring-invoices";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";

const NONE_VALUE = "__none__";

export type ClientOption = { id: string; displayName: string };
export type ItemOption = {
  id: string;
  name: string;
  unitPrice: string;
  defaultTaxRateId: string | null;
};
export type RecurringTaxRateOption = {
  id: string;
  name: string;
  rate: string;
  isExempt: boolean;
};

type LineState = {
  key: string;
  itemId: string;
  description: string;
  quantity: string;
  unitPrice: string;
  taxRateId: string;
};

export type RecurringInvoiceFormValues = {
  id: string;
  name: string;
  clientId: string;
  currency: string;
  frequency: string;
  startDate: string;
  endDate: string;
  dueInDays: string;
  autoFinalize: boolean;
  notes: string;
  termsAndConditions: string;
  lines: LineState[];
};

function emptyLine(): LineState {
  return {
    key: crypto.randomUUID(),
    itemId: "",
    description: "",
    quantity: "1",
    unitPrice: "0",
    taxRateId: "",
  };
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function RecurringInvoiceForm({
  profile,
  clients,
  items,
  taxRates,
}: {
  profile?: RecurringInvoiceFormValues;
  clients: ClientOption[];
  items: ItemOption[];
  taxRates: RecurringTaxRateOption[];
}) {
  const t = useTranslations("recurringInvoices.form");
  const [state, formAction, isPending] = useActionState(
    upsertRecurringProfile,
    undefined,
  );

  const [name, setName] = useState(profile?.name ?? "");
  const [clientId, setClientId] = useState(profile?.clientId ?? "");
  const [currency, setCurrency] = useState(profile?.currency ?? "MAD");
  const [frequency, setFrequency] = useState(profile?.frequency ?? "MONTHLY");
  const [startDate, setStartDate] = useState(profile?.startDate ?? todayIso());
  const [endDate, setEndDate] = useState(profile?.endDate ?? "");
  const [dueInDays, setDueInDays] = useState(profile?.dueInDays ?? "30");
  const [lines, setLines] = useState<LineState[]>(
    profile?.lines && profile.lines.length > 0 ? profile.lines : [emptyLine()],
  );

  const taxRateMap = useMemo(
    () => new Map(taxRates.map((r) => [r.id, r])),
    [taxRates],
  );
  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  function updateLine(key: string, patch: Partial<LineState>) {
    setLines((prev) =>
      prev.map((line) => (line.key === key ? { ...line, ...patch } : line)),
    );
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()]);
  }

  function removeLine(key: string) {
    setLines((prev) =>
      prev.length > 1 ? prev.filter((line) => line.key !== key) : prev,
    );
  }

  function onSelectItem(key: string, itemId: string) {
    if (itemId === NONE_VALUE) {
      updateLine(key, { itemId: "" });
      return;
    }
    const item = itemMap.get(itemId);
    if (!item) return;
    updateLine(key, {
      itemId,
      description: item.name,
      unitPrice: item.unitPrice,
      taxRateId: item.defaultTaxRateId ?? "",
    });
  }

  const totals = useMemo(() => {
    let subtotal = 0;
    const taxByRate = new Map<string, { label: string; amount: number }>();

    for (const line of lines) {
      const qty = Number(line.quantity) || 0;
      const price = Number(line.unitPrice) || 0;
      const lineSubtotal = qty * price;
      subtotal += lineSubtotal;

      const rate = line.taxRateId ? taxRateMap.get(line.taxRateId) : undefined;
      const ratePercent = rate && !rate.isExempt ? Number(rate.rate) : 0;
      const lineTax = (lineSubtotal * ratePercent) / 100;

      const key = rate?.id ?? "none";
      const existing = taxByRate.get(key);
      taxByRate.set(key, {
        label: rate?.name ?? t("none"),
        amount: (existing?.amount ?? 0) + lineTax,
      });
    }

    const taxTotal = [...taxByRate.values()].reduce(
      (sum, t) => sum + t.amount,
      0,
    );

    return { subtotal, taxByRate: [...taxByRate.values()], taxTotal, total: subtotal + taxTotal };
  }, [lines, taxRateMap, t]);

  return (
    <form action={formAction} className="flex flex-col gap-8">
      {profile?.id && <input type="hidden" name="id" value={profile.id} />}
      <input
        type="hidden"
        name="linesJson"
        value={JSON.stringify(
          lines.map((line) => ({
            itemId: line.itemId,
            description: line.description,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            taxRateId: line.taxRateId,
          })),
        )}
      />

      <div className="grid max-w-3xl grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">{t("name")}</Label>
          <Input
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="clientId">{t("client")}</Label>
          <input type="hidden" name="clientId" value={clientId} />
          <Select value={clientId} onValueChange={setClientId}>
            <SelectTrigger id="clientId">
              <SelectValue placeholder={t("selectClient")} />
            </SelectTrigger>
            <SelectContent>
              {clients.map((client) => (
                <SelectItem key={client.id} value={client.id}>
                  {client.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="currency">{t("currency")}</Label>
          <Input
            id="currency"
            name="currency"
            maxLength={3}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="frequency">{t("frequency")}</Label>
          <input type="hidden" name="frequency" value={frequency} />
          <Select value={frequency} onValueChange={setFrequency}>
            <SelectTrigger id="frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WEEKLY">{t("frequency_.WEEKLY")}</SelectItem>
              <SelectItem value="MONTHLY">{t("frequency_.MONTHLY")}</SelectItem>
              <SelectItem value="QUARTERLY">{t("frequency_.QUARTERLY")}</SelectItem>
              <SelectItem value="YEARLY">{t("frequency_.YEARLY")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="startDate">{t("startDate")}</Label>
          <Input
            id="startDate"
            name="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="endDate">{t("endDate")}</Label>
          <Input
            id="endDate"
            name="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">{t("endDateHint")}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="dueInDays">{t("dueInDays")}</Label>
          <Input
            id="dueInDays"
            name="dueInDays"
            type="number"
            min="0"
            max="365"
            value={dueInDays}
            onChange={(e) => setDueInDays(e.target.value)}
            required
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="autoFinalize"
              defaultChecked={profile?.autoFinalize ?? true}
              className="size-4"
            />
            {t("autoFinalize")}
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {t("lines")}
          </h2>
          <Button type="button" variant="outline" size="sm" onClick={addLine}>
            <Plus className="size-4" />
            {t("addLine")}
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-48">{t("item")}</TableHead>
              <TableHead>{t("description")}</TableHead>
              <TableHead className="w-24">{t("quantity")}</TableHead>
              <TableHead className="w-32">{t("unitPrice")}</TableHead>
              <TableHead className="w-40">{t("taxRate")}</TableHead>
              <TableHead className="w-28 text-end">{t("lineTotal")}</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line) => {
              const rate = line.taxRateId
                ? taxRateMap.get(line.taxRateId)
                : undefined;
              const ratePercent = rate && !rate.isExempt ? Number(rate.rate) : 0;
              const lineTotal =
                (Number(line.quantity) || 0) *
                (Number(line.unitPrice) || 0) *
                (1 + ratePercent / 100);

              return (
                <TableRow key={line.key}>
                  <TableCell>
                    <Select
                      value={line.itemId || NONE_VALUE}
                      onValueChange={(value) => onSelectItem(line.key, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("customItem")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE_VALUE}>
                          {t("customItem")}
                        </SelectItem>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      value={line.description}
                      onChange={(e) =>
                        updateLine(line.key, { description: e.target.value })
                      }
                      required
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.quantity}
                      onChange={(e) =>
                        updateLine(line.key, { quantity: e.target.value })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.unitPrice}
                      onChange={(e) =>
                        updateLine(line.key, { unitPrice: e.target.value })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={line.taxRateId || NONE_VALUE}
                      onValueChange={(value) =>
                        updateLine(line.key, {
                          taxRateId: value === NONE_VALUE ? "" : value,
                        })
                      }
                    >
                      <SelectTrigger>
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
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {lineTotal.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={lines.length <= 1}
                      onClick={() => removeLine(line.key)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="flex max-w-sm flex-col gap-1 self-end text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t("subtotal")}</span>
          <span className="tabular-nums">
            {totals.subtotal.toFixed(2)} {currency}
          </span>
        </div>
        {totals.taxByRate.map((tax, index) => (
          <div key={index} className="flex justify-between text-muted-foreground">
            <span>{tax.label}</span>
            <span className="tabular-nums">
              {tax.amount.toFixed(2)} {currency}
            </span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-1 font-semibold">
          <span>{t("total")}</span>
          <span className="tabular-nums">
            {totals.total.toFixed(2)} {currency}
          </span>
        </div>
      </div>

      <div className="grid max-w-3xl grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">{t("notes")}</Label>
          <textarea
            id="notes"
            name="notes"
            defaultValue={profile?.notes ?? ""}
            rows={3}
            className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="termsAndConditions">{t("termsAndConditions")}</Label>
          <textarea
            id="termsAndConditions"
            name="termsAndConditions"
            defaultValue={profile?.termsAndConditions ?? ""}
            rows={3}
            className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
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
