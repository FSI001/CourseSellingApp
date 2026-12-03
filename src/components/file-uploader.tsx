"use client";

import { useRef, useState } from "react";
import { FileText, ImageIcon, Loader, Upload, X } from "@/components/icons";
import { formatBytes } from "@/lib/format";
import { ACCEPT_ATTRIBUTE } from "@/lib/upload-constants";

export type UploadedFile = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
};

type Props = {
  name: string;
  mode: "local" | "blob";
  blobAccess?: "public" | "private";
  label?: string;
  hint?: string;
  accept?: string;
  initial?: UploadedFile | null;
};

export function FileUploader({
  name,
  mode,
  blobAccess = "private",
  label = "File",
  hint = "PDF, image, Word, PowerPoint, Excel, text, ZIP or MP4 · up to 200 MB",
  accept = ACCEPT_ATTRIBUTE,
  initial = null,
}: Props) {
  const [file, setFile] = useState<UploadedFile | null>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handlePick(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    setBusy(true);

    try {
      let uploaded: UploadedFile;

      if (mode === "blob") {
        const { upload } = await import("@vercel/blob/client");
        const safeName = selected.name
          .split(/[\\/]/)
          .pop()!
          .replace(/[^a-zA-Z0-9._-]+/g, "-")
          .replace(/^-+|-+$/g, "");
        if (!safeName) throw new Error("That file name is not valid.");

        const blob = await upload(`uploads/${safeName}`, selected, {
          access: blobAccess,
          handleUploadUrl: "/api/files/blob-upload",
          contentType: selected.type || undefined,
        });

        const response = await fetch("/api/files/complete", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            pathname: blob.pathname,
            url: blob.url,
            name: selected.name,
            mimeType: selected.type,
            size: selected.size,
          }),
        });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Upload failed.");
        uploaded = json;
      } else {
        const body = new FormData();
        body.append("file", selected);
        const response = await fetch("/api/files/upload", { method: "POST", body });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? "Upload failed.");
        uploaded = json;
      }

      setFile(uploaded);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const isImage = file?.mimeType.startsWith("image/");

  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={file?.id ?? ""} />

      {file ? (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-2.5">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/files/${file.id}`}
              alt=""
              className="h-10 w-10 rounded border border-line object-cover"
            />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded border border-line text-faint">
              <FileText width={16} height={16} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-ink">{file.name}</p>
            <p className="text-xs text-faint">{formatBytes(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => setFile(null)}
            className="btn btn-ghost btn-sm px-2"
            aria-label="Remove file"
          >
            <X width={15} height={15} />
          </button>
        </div>
      ) : (
        <label
          className={`flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line-strong bg-bg px-3 py-4 transition-colors hover:border-accent/60 ${
            busy ? "opacity-60" : ""
          }`}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded border border-line text-accent">
            {busy ? <Loader width={16} height={16} /> : <Upload width={16} height={16} />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-ink">
              {busy ? "Uploading…" : "Choose a file"}
            </span>
            <span className="block truncate text-xs text-faint">{hint}</span>
          </span>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            disabled={busy}
            className="sr-only"
            onChange={(event) => handlePick(event.target.files?.[0])}
          />
        </label>
      )}

      {error ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-[color:var(--color-danger)]">
          <ImageIcon width={13} height={13} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
