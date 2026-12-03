import { GraduationCap, Plus, Users, X } from "@/components/icons";
import { AdminFlash } from "@/components/admin/flash";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { SubmitButton } from "@/components/submit-button";
import {
  approveEnrollmentRequest,
  createAdmin,
  createStudent,
  declineEnrollmentRequest,
  deleteUser,
  enrollStudent,
  removeEnrollment,
  resetStudentPassword,
} from "@/lib/actions/admin-people";
import { getSession } from "@/lib/auth";
import { getAllCourses, getAllEnrollments, getAllUsers, getPendingEnrollmentRequests } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Students",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const flash: Record<string, string> = {
  created: "Account created.",
  updated: "Password changed.",
  deleted: "Account deleted.",
  enrolled: "Student enrolled.",
  unenrolled: "Enrollment removed.",
  approved: "Enrollment approved.",
  declined: "Enrollment request declined.",
};

const errors: Record<string, string> = {
  email: "That email address doesn't look right.",
  password: "Passwords need at least 8 characters.",
  exists: "An account with that email already exists.",
  missing: "That account no longer exists.",
  self: "You can't delete the account you're signed in with.",
  "last-admin": "Keep at least one admin account.",
  "admin-password": "Change another admin's password from Settings.",
  "request-missing": "That enrollment request no longer exists.",
};

export default async function AdminStudentsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const [me, users, enrollments, courses, requests] = await Promise.all([
    getSession(),
    getAllUsers(),
    getAllEnrollments(),
    getAllCourses(),
    getPendingEnrollmentRequests(),
  ]);

  const students = users.filter((user) => user.role === "student");
  const admins = users.filter((user) => user.role === "admin");

  const enrollmentsByUser = new Map<string, typeof enrollments>();
  for (const enrollment of enrollments) {
    const list = enrollmentsByUser.get(enrollment.userId) ?? [];
    list.push(enrollment);
    enrollmentsByUser.set(enrollment.userId, list);
  }

  const successKey = ["created", "updated", "deleted", "enrolled", "unenrolled", "approved", "declined"].find(
    (key) => single(query[key]) === "1",
  );
  const success = successKey ? flash[successKey] : null;
  const error = errors[single(query.error)];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[28px] text-ink">Students</h1>
          <p className="mt-1 text-sm text-muted">
            {students.length} {students.length === 1 ? "student" : "students"} ·{" "}
            {enrollments.length} {enrollments.length === 1 ? "enrollment" : "enrollments"}
          </p>
        </div>
        <a href="#add-student" className="btn btn-primary btn-sm">
          <Plus width={15} height={15} />
          Add student
        </a>
      </div>

      {success ? <AdminFlash>{success}</AdminFlash> : null}
      {error ? <AdminFlash tone="error">{error}</AdminFlash> : null}

      {requests.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-sm font-semibold">Enrollment requests</h2>
          <p className="mt-1 text-xs text-faint">
            {requests.length} {requests.length === 1 ? "request is" : "requests are"} waiting for
            approval
          </p>
          <div className="mt-4 space-y-3">
            {requests.map((request) => (
              <div key={request.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{request.userName}</p>
                    <p className="text-xs text-faint">
                      {request.userEmail} · {request.courseTitle}
                    </p>
                    <p className="mt-1 text-[11px] text-faint">{formatDate(request.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <form action={approveEnrollmentRequest}>
                      <input type="hidden" name="id" value={request.id} />
                      <SubmitButton className="btn btn-primary btn-sm" pendingLabel="Approving…">
                        Approve
                      </SubmitButton>
                    </form>
                    <form action={declineEnrollmentRequest}>
                      <input type="hidden" name="id" value={request.id} />
                      <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Declining…">
                        Decline
                      </SubmitButton>
                    </form>
                  </div>
                </div>
                {request.message ? (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                    {request.message}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          {students.length === 0 ? (
            <div className="card p-10 text-center">
              <Users width={24} height={24} className="mx-auto text-faint" />
              <p className="mt-4 text-sm text-muted">No students yet.</p>
              <p className="mt-1 text-xs text-faint">
                Add one with the form on the right, or wait for a contact message.
              </p>
            </div>
          ) : null}

          {students.map((student) => {
            const studentEnrollments = enrollmentsByUser.get(student.id) ?? [];
            const enrolledCourseIds = new Set(studentEnrollments.map((item) => item.courseId));
            const available = courses.filter((course) => !enrolledCourseIds.has(course.id));

            return (
              <div key={student.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{student.name}</p>
                    <p className="truncate text-xs text-faint">
                      {student.email} · joined {formatDate(student.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <details className="group relative">
                      <summary className="btn btn-ghost btn-sm list-none">Password</summary>
                      <form
                        action={resetStudentPassword}
                        className="mt-2 flex flex-wrap items-center gap-2"
                      >
                        <input type="hidden" name="userId" value={student.id} />
                        <input
                          name="password"
                          type="password"
                          minLength={8}
                          required
                          className="input h-8 w-44 py-1 text-xs"
                          placeholder="New password"
                          autoComplete="new-password"
                        />
                        <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Saving…">
                          Save
                        </SubmitButton>
                      </form>
                    </details>

                    <form action={deleteUser}>
                      <input type="hidden" name="userId" value={student.id} />
                      <ConfirmSubmit
                        message={`Delete ${student.name}'s account and its progress?`}
                        className="btn btn-ghost btn-sm px-2 text-[color:var(--color-danger)]"
                      >
                        <X width={14} height={14} />
                      </ConfirmSubmit>
                    </form>
                  </div>
                </div>

                <div className="mt-4 border-t border-line pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
                    Enrolled courses
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {studentEnrollments.length === 0 ? (
                      <span className="text-xs text-faint">Not enrolled in anything yet.</span>
                    ) : null}

                    {studentEnrollments.map((enrollment) => (
                      <span
                        key={enrollment.id}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-white/[0.03] py-0.5 pl-2.5 pr-1 text-[11px] text-muted"
                      >
                        {enrollment.courseTitle}
                        <form action={removeEnrollment}>
                          <input type="hidden" name="enrollmentId" value={enrollment.id} />
                          <SubmitButton
                            className="rounded-full p-1 text-faint transition-colors hover:text-[color:var(--color-danger)]"
                            aria-label={`Remove ${enrollment.courseTitle}`}
                            pendingLabel="Removing…"
                          >
                            <X width={12} height={12} />
                          </SubmitButton>
                        </form>
                      </span>
                    ))}
                  </div>

                  {available.length > 0 ? (
                    <form action={enrollStudent} className="mt-3 flex flex-wrap gap-2">
                      <input type="hidden" name="userId" value={student.id} />
                      <select name="courseId" className="select h-8 max-w-xs flex-1 py-1 text-xs">
                        <option value="">Enroll in a course…</option>
                        {available.map((course) => (
                          <option key={course.id} value={course.id}>
                            {course.title}
                            {course.published ? "" : " (draft)"}
                          </option>
                        ))}
                      </select>
                      <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Enrolling…">
                        Enroll
                      </SubmitButton>
                    </form>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <aside className="space-y-4">
          <div id="add-student" className="card scroll-mt-24 p-5">
            <div className="flex items-center gap-2">
              <GraduationCap width={17} height={17} className="text-accent" />
              <h2 className="text-sm font-semibold">Add a student</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Creates a login. Share the password with them; they can change it after signing in.
            </p>

            <form action={createStudent} className="mt-4 space-y-3">
              <div>
                <label htmlFor="student-name" className="label">
                  Name
                </label>
                <input
                  id="student-name"
                  name="name"
                  className="input"
                  placeholder="Ayesha Rahman"
                  autoComplete="off"
                />
              </div>
              <div>
                <label htmlFor="student-email" className="label">
                  Email
                </label>
                <input
                  id="student-email"
                  name="email"
                  type="email"
                  className="input"
                  required
                  autoComplete="off"
                />
              </div>
              <div>
                <label htmlFor="student-password" className="label">
                  Password
                </label>
                <input
                  id="student-password"
                  name="password"
                  type="password"
                  className="input"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label htmlFor="student-course" className="label">
                  Enroll straight away
                </label>
                <select id="student-course" name="courseId" className="select">
                  <option value="">No course for now</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                      {course.published ? "" : " (draft)"}
                    </option>
                  ))}
                </select>
              </div>
              <SubmitButton className="btn btn-primary w-full" pendingLabel="Creating student…">
                Create student
              </SubmitButton>
            </form>
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-semibold">Admins</h2>
            <ul className="mt-3 space-y-2">
              {admins.map((admin) => (
                <li key={admin.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="min-w-0">
                    <span className="block truncate text-ink">{admin.name}</span>
                    <span className="block truncate text-faint">{admin.email}</span>
                  </span>
                  {admin.id === me?.id ? <span className="chip shrink-0">You</span> : null}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-faint">
              Change your own password in{" "}
              <a href="/admin/settings" className="text-accent hover:underline">
                Settings
              </a>
              .
            </p>

            <details className="group mt-4 border-t border-line pt-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium text-accent">
                <Plus width={13} height={13} />
                Add another admin
              </summary>
              <form action={createAdmin} className="mt-3 space-y-3">
                <div>
                  <label htmlFor="admin-name" className="label">
                    Name
                  </label>
                  <input id="admin-name" name="name" className="input" autoComplete="off" />
                </div>
                <div>
                  <label htmlFor="admin-email" className="label">
                    Email
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    className="input"
                    required
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="label">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    name="password"
                    type="password"
                    className="input"
                    required
                    minLength={8}
                    autoComplete="new-password"
                  />
                </div>
                <SubmitButton className="btn btn-outline w-full" pendingLabel="Creating admin…">
                  Create admin
                </SubmitButton>
              </form>
            </details>
          </div>
        </aside>
      </div>
    </div>
  );
}
