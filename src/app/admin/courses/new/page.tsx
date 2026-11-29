import Link from "next/link";
import { ArrowLeft } from "@/components/icons";
import { AdminFlash } from "@/components/admin/flash";
import { CourseForm } from "@/components/admin/course-form";
import { blobAccess, storageMode } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New course",
};

type SearchParams = Promise<{ error?: string | string[] }>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const errors: Record<string, string> = {
  title: "Give the course a title of at least 3 characters.",
};

export default async function NewCoursePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const error = errors[single(params.error)];

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/courses" className="btn btn-ghost btn-sm -ml-2">
        <ArrowLeft width={15} height={15} />
        Courses
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-semibold tracking-tight">New course</h1>
        <p className="mt-1 text-sm text-muted">
          Save it as a draft first. Lessons, files and the cover image can be added on the next
          screen.
        </p>
      </div>

      {error ? <AdminFlash tone="error">{error}</AdminFlash> : null}

      <div className="card mt-6 p-6">
        <CourseForm uploadMode={storageMode()} blobAccess={blobAccess()} />
      </div>
    </div>
  );
}
