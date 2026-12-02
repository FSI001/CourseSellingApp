import { FileUploader } from "@/components/file-uploader";
import { SubmitButton } from "@/components/submit-button";
import { saveCourse } from "@/lib/actions/admin-courses";
import { LEVELS, levelLabel } from "@/lib/format";
import type { Course, FileRow } from "@/lib/db/schema";

type Props = {
  course?: Course & { cover?: FileRow | null };
  uploadMode: "local" | "blob";
  blobAccess: "public" | "private";
};

export function CourseForm({ course, uploadMode, blobAccess }: Props) {
  return (
    <form action={saveCourse} className="space-y-6">
      {course ? <input type="hidden" name="id" value={course.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label">
            Title
          </label>
          <input
            id="title"
            name="title"
            className="input"
            required
            defaultValue={course?.title ?? ""}
            placeholder="Design Systems from Scratch"
          />
        </div>

        <div>
          <label htmlFor="slug" className="label">
            URL slug
          </label>
          <input
            id="slug"
            name="slug"
            className="input"
            defaultValue={course?.slug ?? ""}
            placeholder="design-systems-from-scratch"
          />
          <p className="mt-1.5 text-xs text-faint">Leave empty to build it from the title.</p>
        </div>

        <div>
          <label htmlFor="price" className="label">
            Price (BDT)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="1"
            className="input"
            defaultValue={course ? Math.round(course.priceCents / 100) : ""}
            placeholder="4900"
          />
          <p className="mt-1.5 text-xs text-faint">Set 0 to show the course as free.</p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="subtitle" className="label">
            Short description
          </label>
          <input
            id="subtitle"
            name="subtitle"
            className="input"
            defaultValue={course?.subtitle ?? ""}
            placeholder="One sentence that explains who it is for."
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">
            Full description
          </label>
          <textarea
            id="description"
            name="description"
            className="textarea min-h-40"
            defaultValue={course?.description ?? ""}
            placeholder="Write a few paragraphs. Leave a blank line between them."
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="highlights" className="label">
            What you&apos;ll learn (one per line)
          </label>
          <textarea
            id="highlights"
            name="highlights"
            className="textarea"
            defaultValue={(course?.highlights ?? []).join("\n")}
            placeholder={"Build a design token pipeline\nWrite accessible components"}
          />
        </div>

        <div className="sm:col-span-2 rounded-xl border border-line bg-surface-2/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-faint">
            Bangla (optional)
          </p>
          <p className="mt-1 text-xs text-faint">
            Shown when a reader picks বাংলা. Leave a field empty to fall back to the English text.
          </p>

          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="title_bn" className="label">
                Title (Bangla)
              </label>
              <input
                id="title_bn"
                name="title_bn"
                lang="bn"
                className="input"
                defaultValue={course?.titleBn ?? ""}
                placeholder="শূন্য থেকে ডিজাইন সিস্টেম"
              />
            </div>

            <div>
              <label htmlFor="subtitle_bn" className="label">
                Short description (Bangla)
              </label>
              <input
                id="subtitle_bn"
                name="subtitle_bn"
                lang="bn"
                className="input"
                defaultValue={course?.subtitleBn ?? ""}
                placeholder="এক বাক্যে বলুন কোর্সটি কার জন্য।"
              />
            </div>

            <div>
              <label htmlFor="description_bn" className="label">
                Full description (Bangla)
              </label>
              <textarea
                id="description_bn"
                name="description_bn"
                lang="bn"
                className="textarea min-h-32"
                defaultValue={course?.descriptionBn ?? ""}
                placeholder="কয়েকটি অনুচ্ছেদ লিখুন। অনুচ্ছেদের মাঝে একটি ফাঁকা লাইন রাখুন।"
              />
            </div>

            <div>
              <label htmlFor="highlights_bn" className="label">
                What you&apos;ll learn (Bangla, one per line)
              </label>
              <textarea
                id="highlights_bn"
                name="highlights_bn"
                lang="bn"
                className="textarea"
                defaultValue={(course?.highlightsBn ?? []).join("\n")}
                placeholder={"ডিজাইন টোকেন পাইপলাইন বানান\nঅ্যাক্সেসিবল কম্পোনেন্ট লিখুন"}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="level" className="label">
            Category
          </label>
          <select id="level" name="level" className="select" defaultValue={course?.level ?? "ssc"}>
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {levelLabel(level)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="duration" className="label">
            Duration (minutes)
          </label>
          <input
            id="duration"
            name="duration"
            type="number"
            min="0"
            step="1"
            className="input"
            defaultValue={course?.durationMinutes ?? ""}
            placeholder="0"
          />
          <p className="mt-1.5 text-xs text-faint">
            Optional. The lesson durations are added up automatically when they exist.
          </p>
        </div>

        <div className="sm:col-span-2">
          <FileUploader
            name="coverFileId"
            label="Cover image"
            mode={uploadMode}
            blobAccess={blobAccess}
            accept=".png,.jpg,.jpeg,.webp,.gif"
            hint="PNG, JPG, WebP or GIF · 16:9 looks best"
            initial={
              course?.cover
                ? {
                    id: course.cover.id,
                    name: course.cover.name,
                    size: course.cover.size,
                    mimeType: course.cover.mimeType,
                  }
                : null
            }
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 border-t border-line pt-5">
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            name="published"
            defaultChecked={course?.published ?? false}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Published
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={course?.featured ?? false}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Featured on the home page
        </label>

        <SubmitButton
          className="btn btn-primary ml-auto"
          pendingLabel={course ? "Saving changes…" : "Creating course…"}
        >
          {course ? "Save changes" : "Create course"}
        </SubmitButton>
      </div>
    </form>
  );
}
