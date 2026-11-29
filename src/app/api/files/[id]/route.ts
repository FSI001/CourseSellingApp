import { getSession } from "@/lib/auth";
import { getFileById } from "@/lib/data";
import { canAccessFile } from "@/lib/access";
import { readStored } from "@/lib/storage";

export const runtime = "nodejs";

function contentDisposition(name: string, inline: boolean) {
  const ascii = name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  return `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const file = await getFileById(id);
  if (!file) return new Response("Not found", { status: 404 });

  const user = await getSession();
  const allowed = await canAccessFile(id, user);
  if (!allowed) {
    return new Response("This file is part of a course you are not enrolled in.", { status: 403 });
  }

  const stored = await readStored(file);
  if (!stored) return new Response("File is missing from storage.", { status: 404 });

  const url = new URL(request.url);
  const forceDownload = url.searchParams.get("download") === "1";
  const inline = !forceDownload && /^(image\/|application\/pdf|video\/)/.test(file.mimeType);

  const headers = new Headers({
    "Content-Type": file.mimeType || "application/octet-stream",
    "Content-Disposition": contentDisposition(file.name, inline),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });

  if (stored.size) headers.set("Content-Length", String(stored.size));

  return new Response(stored.stream, { status: 200, headers });
}
