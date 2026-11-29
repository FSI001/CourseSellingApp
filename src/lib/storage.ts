import path from "node:path";
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { del, get, head, put } from "@vercel/blob";
import { extensionOf } from "./uploads";

export type StorageMode = "blob" | "local";

/**
 * Files live on disk during development and on Vercel Blob once a token is
 * configured. Nothing else in the app needs to know which one is active.
 */
export function storageMode(): StorageMode {
  return process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local";
}

export function blobAccess(): "public" | "private" {
  return process.env.BLOB_ACCESS === "public" ? "public" : "private";
}

const localRoot = process.env.UPLOAD_DIR ?? path.join(process.cwd(), ".data", "uploads");

export type StoredFile = {
  storageKey: string;
  url: string | null;
  name: string;
  mimeType: string;
  size: number;
};

/** Saves a File to .data/uploads and returns the metadata for the files row. */
export async function saveToLocal(file: File, mimeType: string): Promise<StoredFile> {
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const storageKey = `${folder}/${randomUUID()}.${extensionOf(file.name)}`;
  const absolute = path.join(localRoot, storageKey);

  await mkdir(path.dirname(/*turbopackIgnore: true*/ absolute), { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ absolute, Buffer.from(await file.arrayBuffer()));

  return {
    storageKey,
    url: null,
    name: file.name,
    mimeType,
    size: file.size,
  };
}

/** Uploads to Vercel Blob from the server (used by the setup script only). */
export async function saveToBlob(file: File, mimeType: string): Promise<StoredFile> {
  const storageKey = `uploads/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${extensionOf(file.name)}`;
  const result = await put(storageKey, file, {
    access: blobAccess(),
    contentType: mimeType,
    addRandomSuffix: false,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  return {
    storageKey: result.pathname,
    url: result.url,
    name: file.name,
    mimeType,
    size: file.size,
  };
}

export async function verifyBlobUpload(pathname: string) {
  return head(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
}

export type StoredStream = {
  stream: ReadableStream<Uint8Array>;
  size?: number;
  contentType?: string;
};

export async function readStored(file: {
  storageKey: string;
  url: string | null;
  mimeType: string;
}): Promise<StoredStream | null> {
  if (storageMode() === "blob") {
    const result = await get(file.storageKey, {
      access: blobAccess(),
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    if (!result) return null;
    return {
      stream: result.stream as ReadableStream<Uint8Array>,
      size: result.blob.size ?? undefined,
      contentType: result.blob.contentType ?? file.mimeType,
    };
  }

  const absolute = path.join(/*turbopackIgnore: true*/ localRoot, file.storageKey);
  const nodeStream = createReadStream(/*turbopackIgnore: true*/ absolute);
  return {
    stream: Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>,
    contentType: file.mimeType,
  };
}

export async function removeStored(file: { storageKey: string; url: string | null }) {
  if (storageMode() === "blob") {
    await del(file.url ?? file.storageKey, { token: process.env.BLOB_READ_WRITE_TOKEN });
    return;
  }
  await unlink(path.join(/*turbopackIgnore: true*/ localRoot, file.storageKey)).catch(
    () => undefined,
  );
}
