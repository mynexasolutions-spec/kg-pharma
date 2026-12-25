import "server-only";
import type { StoredImage } from "../types";
import { env } from "./env";

const authorization = () => `Basic ${Buffer.from(`${env.imagekitPrivateKey()}:`).toString("base64")}`;

/** Trust the file's own bytes, not its name or claimed type. SVG is refused because it can carry scripts. */
function imageType(bytes: Buffer) {
  const text = bytes.toString("latin1", 0, 16);
  if (text.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (text.startsWith("\xff\xd8\xff")) return "jpg";
  if (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP") return "webp";
  if (text.slice(4, 8) === "ftyp" && /^avi[fs]/.test(text.slice(8, 12))) return "avif";
  return null;
}

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export async function uploadToImageKit(file: File): Promise<{ image: StoredImage } | { error: string }> {
  if (file.size > MAX_IMAGE_BYTES) return { error: "Images can be up to 4 MB." };
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return { error: "Use a JPG, PNG, WebP or AVIF image." };
  const base = file.name.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "image";
  const form = new FormData();
  form.append("file", new Blob([bytes]), `${base}.${type}`);
  form.append("fileName", `${base}.${type}`);
  form.append("folder", "/kg-pharma/uploads");
  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", headers: { Authorization: authorization() }, body: form });
  if (!response.ok) {
    console.error("ImageKit upload failed", response.status);
    return { error: "The image could not be uploaded. Please try again." };
  }
  const body: { url: string; fileId: string } = await response.json();
  return { image: { url: body.url, fileId: body.fileId } };
}

/** Best effort: a leftover file is harmless, a failed save is not. */
export async function deleteFromImageKit(images: StoredImage[]) {
  await Promise.allSettled(images.filter((i) => i.fileId).map((i) => fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(i.fileId)}`, { method: "DELETE", headers: { Authorization: authorization() } })));
}

export const isOurImage = (url: string) => url.startsWith(`${env.imagekitUrl()}/`);
