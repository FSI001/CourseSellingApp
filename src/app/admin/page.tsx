import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  MessageSquare,
  Plus,
  Users,
} from "@/components/icons";
import { getAdminOverview, getRecentMessages, getAllCourses } from "@/lib/data";
import { formatDateTime, formatPrice, levelLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [overview, messages, courses] = await Promise.all([
    getAdminOverview(),
    getRecentMessages(5),
    getAllCourses(),
  ]);

  const stats = [
    {
      label: "Courses",
      value: overview.courses,
      hint: `${overview.published} published`,
      icon: BookOpen,
      href: "/admin/courses",
    },
    {
      label: "Lessons",
      value: overview.lessons,
      hint: "across all courses",
      icon: GraduationCap,
      href: "/admin/courses",
    },
    {
      label: "Students",
      value: overview.students,
      hint: `${overview.enrollments} enrollments · ${overview.pendingRequests} pending`,
      icon: Users,
      href: "/admin/students",
    },
    {
      label: "Unread messages",
      value: overview.unread,
      hint: "from the contact form",
      icon: MessageSquare,
      href: "/admin/messages",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[28px] text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Everything about your courses in one place.</p>
        </div>
        <Link href="/admin/courses/new" className="btn btn-primary btn-sm">
          <Plus width={15} height={15} />
          New course
        </Link>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card p-5 transition-colors hover:border-line-strong"
          >
            <div className="flex items-center justify-between">
              <stat.icon width={17} height={17} className="text-accent" />
              <ArrowRight width={14} height={14} className="text-faint" />
            </div>
            <p className="display mt-4 text-[30px] leading-none text-ink">{stat.value}</p>
            <p className="mt-2 text-xs text-faint">{stat.label}</p>
            <p className="mt-1 text-[11px] text-faint/80">{stat.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-sm font-semibold">Recent messages</h2>
            <Link href="/admin/messages" className="text-xs text-accent hover:underline">
              All messages
            </Link>
          </div>

          {messages.length === 0 ? (
            <p className="px-5 py-8 text-sm text-faint">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {messages.map((message) => (
                <li key={message.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium">
                      {message.name}
                      {!message.isRead ? (
                        <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />
                      ) : null}
                    </p>
                    <span className="shrink-0 text-[11px] text-faint">
                      {formatDateTime(message.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {message.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-sm font-semibold">Courses</h2>
            <Link href="/admin/courses" className="text-xs text-accent hover:underline">
              Manage
            </Link>
          </div>

          {courses.length === 0 ? (
            <div className="px-5 py-8">
              <p className="text-sm text-faint">No courses yet.</p>
              <Link href="/admin/courses/new" className="btn btn-primary btn-sm mt-4">
                Create the first one
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {courses.slice(0, 5).map((course) => (
                <li key={course.id}>
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{course.title}</p>
                      <p className="text-xs text-faint">
                        {levelLabel(course.level)} · {formatPrice(course.priceCents)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-[11px] font-semibold ${
                        course.published ? "text-[color:var(--color-success)]" : "text-faint"
                      }`}
                    >
                      {course.published ? "Live" : "Draft"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
