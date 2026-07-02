"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useTranslations } from "next-intl";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  total: {
    label: "Encaissé",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function RevenueChart({
  data,
}: {
  data: { label: string; total: number }[];
}) {
  const t = useTranslations("dashboard");

  return (
    <ChartContainer config={chartConfig} className="h-[220px] w-full">
      <BarChart data={data}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => `${value} MAD`}
              labelKey="label"
              nameKey="total"
              hideIndicator
            />
          }
        />
        <Bar dataKey="total" name={t("revenueChart.total")} fill="var(--color-total)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
