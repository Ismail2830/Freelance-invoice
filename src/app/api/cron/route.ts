import { NextResponse } from "next/server";
import { generateDueRecurringInvoices } from "@/server/recurring/generate-recurring-invoices.service";
import {
  updateOverdueInvoiceStatuses,
  sendDueReminders,
} from "@/server/reminders/send-due-reminders.service";

/**
 * Daily job entry point (wire to Vercel Cron or any scheduler that can send
 * a Bearer token). Runs recurring-invoice generation, the overdue status
 * sweep, and reminder emails in one pass.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return new NextResponse("CRON_SECRET is not configured", { status: 500 });
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const generated = await generateDueRecurringInvoices();
  const overdueCount = await updateOverdueInvoiceStatuses();
  const reminders = await sendDueReminders();

  return NextResponse.json({
    generatedInvoices: generated.length,
    markedOverdue: overdueCount,
    remindersSent: reminders.length,
  });
}
