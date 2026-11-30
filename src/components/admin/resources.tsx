import { Download, FileText, Plus } from "@/components/icons";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FileUploader } from "@/components/file-uploader";
import { SubmitButton } from "@/components/submit-button";
import { addResource, deleteResource } from "@/lib/actions/admin-curriculum";
import { formatBytes } from "@/lib/format";

type Resource = {
  id: string;
  title: string;
  fileId: string;
  name: string;
  mimeType: string;
  size: number;
};

type Props = {
  courseId: string;
  resources: Resource[];
  uploadMode: "local" | "blob";
  blobAccess: "public" | "private";
};

export function ResourcesPanel({ courseId, resources, uploadMode, blobAccess }: Props) {
  return (
    <section id="files" className="mt-12 scroll-mt-24">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Course files</h2>
        <p className="mt-1 text-sm text-muted">
          PDFs, slides, images and templates. Enrolled students download these from the course page.
        </p>
      </div>

      <ul className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {resources.length === 0 ? (
          <li className="bg-surface px-5 py-4 text-sm text-faint">No files yet.</li>
        ) : null}

        {resources.map((resource) => (
          <li key={resource.id} className="flex flex-wrap items-center gap-3 bg-surface px-5 py-3.5">
            <FileText width={16} height={16} className="shrink-0 text-faint" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{resource.title}</p>
              <p className="truncate text-xs text-faint">
                {resource.name} · {formatBytes(resource.size)}
              </p>
            </div>
            <a
              href={`/api/files/${resource.fileId}`}
              className="btn btn-ghost btn-sm shrink-0 px-2"
              aria-label={`Download ${resource.name}`}
            >
              <Download width={14} height={14} />
            </a>
            <form action={deleteResource} className="shrink-0">
              <input type="hidden" name="courseId" value={courseId} />
              <input type="hidden" name="resourceId" value={resource.id} />
              <ConfirmSubmit message={`Remove "${resource.title}" from this course?`}>
                Remove
              </ConfirmSubmit>
            </form>
          </li>
        ))}
      </ul>

      <details className="group mt-4 rounded-xl border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-sm font-medium text-accent">
          <Plus width={15} height={15} />
          Add a file to this course
        </summary>

        <form action={addResource} className="space-y-4 border-t border-line p-5">
          <input type="hidden" name="courseId" value={courseId} />

          <div>
            <label className="label">File title</label>
            <input
              name="title"
              className="input"
              placeholder="Workbook — Module 1"
              maxLength={160}
            />
            <p className="mt-1.5 text-xs text-faint">
              Shown on the course page. Leave empty to use a generic name.
            </p>
          </div>

          <FileUploader
            name="fileId"
            label="File"
            mode={uploadMode}
            blobAccess={blobAccess}
            hint="PDF, image, Word, PowerPoint, Excel, text, ZIP or MP4 · up to 200 MB"
          />

          <SubmitButton className="btn btn-primary btn-sm" pendingLabel="Adding file…">
            Add file
          </SubmitButton>
        </form>
      </details>
    </section>
  );
}
