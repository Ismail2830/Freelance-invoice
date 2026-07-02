import "server-only";
import { Resend } from "resend";

const FROM_ADDRESS = process.env.EMAIL_FROM || "ISM Invoice <onboarding@resend.dev>";

export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
};

export type SendEmailResult = { sent: boolean };

/**
 * Sends via Resend when RESEND_API_KEY is configured. Without a key (local
 * dev, or an org that hasn't set one up yet) it logs the email to the
 * console instead of throwing, so recurring-invoice and reminder jobs keep
 * working end-to-end without a real email provider.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log(
      `[email:not-configured] to=${input.to} subject="${input.subject}"`,
    );
    return { sent: false };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
    if (error) {
      console.error("[email:send-failed]", error);
      return { sent: false };
    }
    return { sent: true };
  } catch (error) {
    console.error("[email:send-failed]", error);
    return { sent: false };
  }
}

export function renderReminderEmail(input: {
  organizationName: string;
  clientName: string;
  invoiceNumber: string;
  total: string;
  balanceDue: string;
  currency: string;
  dueDate: string;
  isOverdue: boolean;
  invoiceUrl: string;
}): { subject: string; html: string } {
  const subject = input.isOverdue
    ? `Facture ${input.invoiceNumber} en retard de paiement`
    : `Rappel : facture ${input.invoiceNumber} à échéance le ${input.dueDate}`;

  const statusLine = input.isOverdue
    ? `Cette facture est en retard de paiement depuis le ${input.dueDate}.`
    : `Cette facture arrive à échéance le ${input.dueDate}.`;

  const html = `
    <div style="font-family: sans-serif; color: #1a1a1a; max-width: 480px;">
      <p>Bonjour ${input.clientName},</p>
      <p>${statusLine}</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
        <tr><td style="padding: 4px 0; color: #666;">Facture</td><td style="text-align: right;">${input.invoiceNumber}</td></tr>
        <tr><td style="padding: 4px 0; color: #666;">Montant total</td><td style="text-align: right;">${input.total} ${input.currency}</td></tr>
        <tr><td style="padding: 4px 0; color: #666; font-weight: bold;">Solde dû</td><td style="text-align: right; font-weight: bold;">${input.balanceDue} ${input.currency}</td></tr>
      </table>
      <p><a href="${input.invoiceUrl}" style="display: inline-block; background: #111; color: #fff; padding: 10px 16px; text-decoration: none; border-radius: 6px;">Voir la facture</a></p>
      <p style="color: #666; font-size: 13px;">${input.organizationName}</p>
    </div>
  `;

  return { subject, html };
}
