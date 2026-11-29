import path from "node:path";
import { MAX_UPLOAD_BYTES, ACCEPT_ATTRIBUTE } from "./upload-constants";

export { MAX_UPLOAD_BYTES, ACCEPT_ATTRIBUTE };

/** The types of file the admin panel accepts as course material. */
export const ALLOWED_UPLOADS: Record<string, { mime: string[]; label: string }> = {
  pdf: { mime: ["application/pdf"], label: "PDF" },
  png: { mime: ["image/png"], label: "PNG image" },
  jpg: { mime: ["image/jpeg"], label: "JPEG image" },
  jpeg: { mime: ["image/jpeg"], label: "JPEG image" },
  webp: { mime: ["image/webp"], label: "WebP image" },
  gif: { mime: ["image/gif"], label: "GIF image" },
  doc: { mime: ["application/msword"], label: "Word document" },
  docx: {
    mime: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    label: "Word document",
  },
  ppt: { mime: ["application/vnd.ms-powerpoint"], label: "PowerPoint" },
  pptx: {
    mime: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
    label: "PowerPoint",
  },
  xls: { mime: ["application/vnd.ms-excel"], label: "Excel sheet" },
  xlsx: {
    mime: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    label: "Excel sheet",
  },
  txt: { mime: ["text/plain"], label: "Text file" },
  md: { mime: ["text/markdown", "text/plain"], label: "Markdown" },
  csv: { mime: ["text/csv", "application/vnd.ms-excel", "text/plain"], label: "CSV" },
  zip: { mime: ["application/zip", "application/x-zip-compressed"], label: "ZIP archive" },
  mp4: { mime: ["video/mp4"], label: "MP4 video" },
};

export function extensionOf(filename: string) {
  const ext = path.extname(filename).replace(".", "").toLowerCase();
  return ext;
}

export function isAllowedExtension(ext: string) {
  return Boolean(ALLOWED_UPLOADS[ext]);
}

export type UploadCheck =
  | { ok: true; extension: string; mimeType: string }
  | { ok: false; error: string };

export function checkUpload(file: { name: string; size: number; type?: string }): UploadCheck {
  const extension = extensionOf(file.name);

  if (!isAllowedExtension(extension)) {
    return {
      ok: false,
      error: `"${extension || "unknown"}" files are not allowed. Use PDF, image, Office document, text, ZIP or MP4.`,
    };
  }

  if (file.size <= 0) {
    return { ok: false, error: "That file is empty." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "That file is larger than 200 MB." };
  }

  const allowed = ALLOWED_UPLOADS[extension];
  const declared = (file.type ?? "").toLowerCase();
  const mimeType = declared && allowed.mime.includes(declared) ? declared : allowed.mime[0];

  return { ok: true, extension, mimeType };
}

export function fileIconLabel(ext: string) {
  const entry = ALLOWED_UPLOADS[ext];
  return entry ? entry.label : "File";
}
