"use server";

import { getCurrentOrgContext } from "@/server/context/org-context";
import { uploadReceiptFile, type UploadReceiptResult } from "@/lib/blob";

export async function uploadExpenseReceiptAction(
  formData: FormData,
): Promise<UploadReceiptResult> {
  const ctx = await getCurrentOrgContext();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Aucun fichier sélectionné." };
  }

  return uploadReceiptFile(ctx.organizationId, file);
}
