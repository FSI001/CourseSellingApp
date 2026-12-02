import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  FileText,
  Play,
  Plus,
  Unlock,
  Video,
} from "@/components/icons";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FileUploader } from "@/components/file-uploader";
import { SubmitButton } from "@/components/submit-button";
import {
  addLesson,
  addSection,
  deleteLesson,
  deleteSection,
  moveLesson,
  moveSection,
  renameSection,
  updateLesson,
} from "@/lib/actions/admin-curriculum";
import type { FileRow, Lesson, Section } from "@/lib/db/schema";

type Props = {
  courseId: string;
  sections: (Section & { lessons: Lesson[] })[];
  files: Record<string, FileRow>;
  uploadMode: "local" | "blob";
  blobAccess: "public" | "private";
};

function MoveButton({
  action,
  courseId,
  id,
  direction,
  idName,
  sectionId,
}: {
  action: (formData: FormData) => Promise<void>;
  courseId: string;
  id: string;
  direction: "up" | "down";
  idName: "sectionId" | "lessonId";
  sectionId?: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="courseId" value={courseId} />
      {sectionId ? <input type="hidden" name="sectionId" value={sectionId} /> : null}
      <input type="hidden" name={idName} value={id} />
      <input type="hidden" name="direction" value={direction} />
      <SubmitButton
        className="btn btn-ghost btn-sm px-1.5"
        aria-label={direction === "up" ? "Move up" : "Move down"}
        pendingLabel={direction === "up" ? "Moving up…" : "Moving down…"}
      >
        {direction === "up" ? (
          <ArrowUp width={14} height={14} />
        ) : (
          <ArrowDown width={14} height={14} />
        )}
      </SubmitButton>
    </form>
  );
}

export function CurriculumBuilder({ courseId, sections, files, uploadMode, blobAccess }: Props) {
  return (
    <section id="curriculum" className="mt-12 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Curriculum</h2>
          <p className="mt-1 text-sm text-muted">
            Sections hold the lessons. Lessons marked free are open to everyone.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {sections.length === 0 ? (
          <p className="card p-6 text-sm text-faint">
            No sections yet. Add one below to start building the course.
          </p>
        ) : null}

        {sections.map((section, sectionIndex) => (
          <div key={section.id} className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line bg-surface-2/50 px-4 py-3">
              <span className="text-xs font-semibold text-faint">
                {String(sectionIndex + 1).padStart(2, "0")}
              </span>
              <h3 className="min-w-0 flex-1 truncate text-sm font-semibold">{section.title}</h3>
              <span className="shrink-0 text-xs text-faint">
                {section.lessons.length} {section.lessons.length === 1 ? "lesson" : "lessons"}
              </span>
              <MoveButton
                action={moveSection}
                courseId={courseId}
                id={section.id}
                direction="up"
                idName="sectionId"
              />
              <MoveButton
                action={moveSection}
                courseId={courseId}
                id={section.id}
                direction="down"
                idName="sectionId"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2">
              <form action={renameSection} className="flex min-w-0 flex-1 flex-wrap gap-2">
                <input type="hidden" name="courseId" value={courseId} />
                <input type="hidden" name="sectionId" value={section.id} />
                <input
                  name="title"
                  defaultValue={section.title}
                  className="input h-8 min-w-0 flex-1 py-1 text-xs"
                  aria-label="Section title"
                />
                <input
                  name="title_bn"
                  defaultValue={section.titleBn}
                  className="input h-8 min-w-0 flex-1 py-1 text-xs"
                  aria-label="Section title in Bangla"
                  placeholder="বাংলা শিরোনাম (ঐচ্ছিক)"
                  lang="bn"
                />
                <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Renaming…">
                  Rename
                </SubmitButton>
              </form>
              <form action={deleteSection}>
                <input type="hidden" name="courseId" value={courseId} />
                <input type="hidden" name="sectionId" value={section.id} />
                <ConfirmSubmit
                  message={`Delete the section "${section.title}" and its ${section.lessons.length} lessons?`}
                >
                  Delete section
                </ConfirmSubmit>
              </form>
            </div>

            <ul className="divide-y divide-line">
              {section.lessons.map((lesson, lessonIndex) => {
                const attached = lesson.fileId ? files[lesson.fileId] : null;

                return (
                  <li key={lesson.id}>
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-surface-2/40">
                        <span className="w-5 text-xs text-faint">{lessonIndex + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-ink">
                          {lesson.title}
                        </span>
                        {lesson.isFree ? (
                          <span className="chip chip-accent shrink-0">Free</span>
                        ) : null}
                        <span className="shrink-0 text-faint">
                          {lesson.youtubeId ? (
                            <Video width={14} height={14} />
                          ) : attached ? (
                            <FileText width={14} height={14} />
                          ) : (
                            <Play width={14} height={14} />
                          )}
                        </span>
                        <span className="hidden shrink-0 text-xs text-faint sm:block">
                          {lesson.durationMinutes > 0 ? `${lesson.durationMinutes} min` : "—"}
                        </span>
                        <ChevronDown
                          width={15}
                          height={15}
                          className="shrink-0 text-faint transition-transform group-open:rotate-180"
                        />
                      </summary>

                      <div className="border-t border-line bg-bg/40 p-4">
                        <form action={updateLesson} className="space-y-4">
                          <input type="hidden" name="courseId" value={courseId} />
                          <input type="hidden" name="lessonId" value={lesson.id} />

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <label className="label">Lesson title</label>
                              <input name="title" className="input" defaultValue={lesson.title} required />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="label">Lesson title (Bangla, optional)</label>
                              <input
                                name="title_bn"
                                lang="bn"
                                className="input"
                                defaultValue={lesson.titleBn}
                                placeholder="বাংলা শিরোনাম"
                              />
                            </div>

                            <div>
                              <label className="label">YouTube video</label>
                              <input
                                name="youtube"
                                className="input"
                                defaultValue={lesson.youtubeId ?? ""}
                                placeholder="https://youtu.be/… or video id"
                              />
                            </div>

                            <div>
                              <label className="label">Duration (minutes)</label>
                              <input
                                name="duration"
                                type="number"
                                min="0"
                                className="input"
                                defaultValue={lesson.durationMinutes || ""}
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="label">Lesson notes</label>
                              <textarea
                                name="description"
                                className="textarea min-h-20"
                                defaultValue={lesson.description}
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="label">Lesson notes (Bangla, optional)</label>
                              <textarea
                                name="description_bn"
                                lang="bn"
                                className="textarea min-h-20"
                                defaultValue={lesson.descriptionBn}
                                placeholder="বাংলা নোট লিখুন। খালি রাখলে ইংরেজি নোট দেখানো হবে।"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <FileUploader
                                name="fileId"
                                label="Attachment"
                                mode={uploadMode}
                                blobAccess={blobAccess}
                                initial={
                                  attached
                                    ? {
                                        id: attached.id,
                                        name: attached.name,
                                        size: attached.size,
                                        mimeType: attached.mimeType,
                                      }
                                    : null
                                }
                              />
                            </div>
                          </div>

                          <label className="flex items-center gap-2 text-sm text-muted">
                            <input
                              type="checkbox"
                              name="isFree"
                              defaultChecked={lesson.isFree}
                              className="h-4 w-4 accent-[var(--color-accent)]"
                            />
                            Free preview lesson
                          </label>

                          <SubmitButton className="btn btn-primary btn-sm" pendingLabel="Saving lesson…">
                            Save lesson
                          </SubmitButton>
                        </form>

                        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                          <div className="flex items-center gap-1">
                            <MoveButton
                              action={moveLesson}
                              courseId={courseId}
                              id={lesson.id}
                              direction="up"
                              idName="lessonId"
                              sectionId={section.id}
                            />
                            <MoveButton
                              action={moveLesson}
                              courseId={courseId}
                              id={lesson.id}
                              direction="down"
                              idName="lessonId"
                              sectionId={section.id}
                            />
                          </div>

                          <form action={deleteLesson}>
                            <input type="hidden" name="courseId" value={courseId} />
                            <input type="hidden" name="lessonId" value={lesson.id} />
                            <ConfirmSubmit message={`Delete the lesson "${lesson.title}"?`}>
                              Delete lesson
                            </ConfirmSubmit>
                          </form>
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line p-4">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-accent">
                  <Plus width={15} height={15} />
                  Add a lesson to this section
                </summary>

                <form action={addLesson} className="mt-4 space-y-4">
                  <input type="hidden" name="courseId" value={courseId} />
                  <input type="hidden" name="sectionId" value={section.id} />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="label">Lesson title</label>
                      <input
                        name="title"
                        className="input"
                        required
                        placeholder="What this lesson covers"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="label">Lesson title (Bangla, optional)</label>
                      <input
                        name="title_bn"
                        lang="bn"
                        className="input"
                        placeholder="বাংলা শিরোনাম"
                      />
                    </div>

                    <div>
                      <label className="label">YouTube video</label>
                      <input
                        name="youtube"
                        className="input"
                        placeholder="https://youtu.be/… or video id"
                      />
                    </div>

                    <div>
                      <label className="label">Duration (minutes)</label>
                      <input name="duration" type="number" min="0" className="input" />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="label">Lesson notes</label>
                      <textarea name="description" className="textarea min-h-20" />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="label">Lesson notes (Bangla, optional)</label>
                      <textarea
                        name="description_bn"
                        lang="bn"
                        className="textarea min-h-20"
                        placeholder="বাংলা নোট লিখুন। খালি রাখলে ইংরেজি নোট দেখানো হবে।"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <FileUploader
                        name="fileId"
                        label="Attachment"
                        mode={uploadMode}
                        blobAccess={blobAccess}
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-muted">
                    <input
                      type="checkbox"
                      name="isFree"
                      className="h-4 w-4 accent-[var(--color-accent)]"
                    />
                    Free preview lesson
                  </label>

                  <SubmitButton className="btn btn-primary btn-sm" pendingLabel="Adding lesson…">
                    Add lesson
                  </SubmitButton>
                </form>
              </details>
            </div>
          </div>
        ))}
      </div>

      <form action={addSection} className="mt-5 flex flex-wrap gap-2">
        <input type="hidden" name="courseId" value={courseId} />
        <input
          name="title"
          className="input min-w-0 flex-1"
          placeholder="New section title, e.g. Foundations"
          required
        />
        <input
          name="title_bn"
          lang="bn"
          className="input min-w-0 flex-1"
          placeholder="বাংলা শিরোনাম (ঐচ্ছিক)"
        />
        <SubmitButton className="btn btn-outline" pendingLabel="Adding section…">
          <Plus width={15} height={15} />
          Add section
        </SubmitButton>
      </form>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-faint">
        <Unlock width={13} height={13} />
        A lesson without a video or attachment still shows in the curriculum, but has nothing to
        play.
      </p>
    </section>
  );
}
