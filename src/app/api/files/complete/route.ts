import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { removeStored, storageMode, verifyBlobUpload } from "@/lib/storage";
import { checkUpload } from "@/lib/uploads";

export const runtime = "nodejs";

type Payload = {
  pathname?: string;
  url?: string;
  name?: string;
  mimeType?: string;
};

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return Response.json({ error: "Sign in as an admin to upload files." }, { status: 401 });
  }

  if (storageMode() !== "blob") {
    return Response.json({ error: "Blob storage is not configured." }, { status: 400 });
  }

  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const pathname = payload.pathname ?? "";
  const name = payload.name ?? "";

  if (!pathname.startsWith("uploads/") || !name) {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }

  let info;
  try {
    info = await verifyBlobUpload(pathname);
  } catch {
    return Response.json({ error: "That upload could not be found in storage." }, { status: 400 });
  }

  const check = checkUpload({
    name,
    size: info.size ?? 0,
    type: payload.mimeType,
  });

  if (!check.ok) {
    await removeStored({ storageKey: pathname, url: info.url }).catch(() => undefined);
    return Response.json({ error: check.error }, { status: 400 });
  }

  const db = getDb();
  const [row] = await db
    .insert(files)
    .values({
      name,
      storageKey: pathname,
      url: info.url,
      mimeType: check.mimeType,
      size: info.size ?? 0,
    })
    .returning({ id: files.id, name: files.name, size: files.size, mimeType: files.mimeType });

  return Response.json(row);
}
