import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSession } from "@/lib/auth";
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/lib/upload-constants";
import { blobAccess } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return Response.json({ error: "Sign in as an admin to upload files." }, { status: 401 });
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ALLOWED_MIME_TYPES,
        maximumSizeInBytes: MAX_UPLOAD_BYTES,
        access: blobAccess(),
        addRandomSuffix: true,
      }),
      onUploadCompleted: async () => {
        // The browser registers the file with /api/files/complete once the
        // upload finishes, so nothing is needed here.
      },
    });

    return Response.json(jsonResponse);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 400 },
    );
  }
}
