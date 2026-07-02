import "server-only";
import { put } from "@vercel/blob";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export type UploadReceiptResult = { url?: string; error?: string };

export async function uploadReceiptFile(
  organizationId: string,
  file: File,
): Promise<UploadReceiptResult> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      error:
        "Le stockage des reçus n'est pas configuré (BLOB_READ_WRITE_TOKEN manquant).",
    };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: "Format de fichier non pris en charge (JPEG, PNG, WebP ou PDF)." };
  }

  if (file.size > MAX_SIZE_BYTES) {
    return { error: "Le fichier dépasse la taille maximale de 10 Mo." };
  }

  try {
    const blob = await put(
      `receipts/${organizationId}/${crypto.randomUUID()}-${file.name}`,
      file,
      { access: "public" },
    );
    return { url: blob.url };
  } catch (error) {
    console.error("[blob:upload-failed]", error);
    return { error: "Échec du téléversement du reçu." };
  }
}
