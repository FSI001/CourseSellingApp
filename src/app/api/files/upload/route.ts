import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { saveToLocal, storageMode } from "@/lib/storage";
import { checkUpload } from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return Response.json({ error: "Sign in as an admin to upload files." }, { status: 401 });
  }

  if (storageMode() === "blob") {
    return Response.json(
      { error: "This deployment uploads straight to Vercel Blob. Reload the page and try again." },
      { status: 400 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "No file was sent." }, { status: 400 });
  }

  const check = checkUpload({ name: file.name, size: file.size, type: file.type });
  if (!check.ok) {
    return Response.json({ error: check.error }, { status: 400 });
  }

  const stored = await saveToLocal(file, check.mimeType);

  const db = getDb();
  const [row] = await db
    .insert(files)
    .values({
      name: stored.name,
      storageKey: stored.storageKey,
      url: stored.url,
      mimeType: stored.mimeType,
      size: stored.size,
    })
    .returning({ id: files.id, name: files.name, size: files.size, mimeType: files.mimeType });

  return Response.json(row);
}
