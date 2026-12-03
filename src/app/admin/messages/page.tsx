import Link from "next/link";
import { Check, Mail, MessageSquare, X } from "@/components/icons";
import { AdminFlash } from "@/components/admin/flash";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { SubmitButton } from "@/components/submit-button";
import { deleteMessage, markAllRead, toggleMessageRead } from "@/lib/actions/admin-messages";
import { getAllMessages } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Messages",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const messages = await getAllMessages();
  const unread = messages.filter((message) => !message.isRead).length;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[28px] text-ink">Messages</h1>
          <p className="mt-1 text-sm text-muted">
            {messages.length} {messages.length === 1 ? "message" : "messages"}
            {unread > 0 ? ` · ${unread} unread` : ""}
          </p>
        </div>

        {unread > 0 ? (
          <form action={markAllRead}>
            <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Marking read…">
              <Check width={14} height={14} />
              Mark all read
            </SubmitButton>
          </form>
        ) : null}
      </div>

      {single(query.deleted) === "1" ? <AdminFlash>Message deleted.</AdminFlash> : null}

      {messages.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <MessageSquare width={24} height={24} className="mx-auto text-faint" />
          <p className="mt-4 text-sm text-muted">No messages yet.</p>
          <p className="mt-1 text-xs text-faint">
            Anything sent through the contact form lands here.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {messages.map((message) => (
            <li
              key={message.id}
              className={`card p-5 ${message.isRead ? "" : "border-accent/35"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {message.name}
                    {!message.isRead ? (
                      <span className="chip chip-accent">New</span>
                    ) : null}
                  </p>
                  <a
                    href={`mailto:${message.email}`}
                    className="mt-0.5 block truncate text-xs text-accent transition-colors hover:text-accent-soft"
                  >
                    {message.email}
                  </a>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  {message.courseSlug ? (
                    <Link
                      href={`/courses/${message.courseSlug}`}
                      target="_blank"
                      className="chip"
                    >
                      {message.courseSlug}
                    </Link>
                  ) : null}
                  <span className="text-[11px] text-faint">
                    {formatDateTime(message.createdAt)}
                  </span>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                {message.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <a href={`mailto:${message.email}`} className="btn btn-outline btn-sm">
                  <Mail width={14} height={14} />
                  Reply
                </a>

                <form action={toggleMessageRead}>
                  <input type="hidden" name="id" value={message.id} />
                  <SubmitButton className="btn btn-ghost btn-sm" pendingLabel="Updating…">
                    {message.isRead ? "Mark unread" : "Mark read"}
                  </SubmitButton>
                </form>

                <form action={deleteMessage} className="ml-auto">
                  <input type="hidden" name="id" value={message.id} />
                  <ConfirmSubmit
                    message={`Delete the message from ${message.name}?`}
                    className="btn btn-ghost btn-sm px-2 text-[color:var(--color-danger)]"
                  >
                    <X width={14} height={14} />
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
