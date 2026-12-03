import { AlertCircle, CheckCircle } from "@/components/icons";

/** The green/red banner admin pages show after a form posts and redirects back. */
export function AdminFlash({
  tone = "success",
  children,
}: {
  tone?: "success" | "error";
  children: React.ReactNode;
}) {
  const success = tone === "success";

  return (
    <div
      className={`notice mt-5 ${success ? "notice-success" : "notice-danger"}`}
      role="status"
    >
      {success ? (
        <CheckCircle width={17} height={17} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle width={17} height={17} className="mt-0.5 shrink-0" />
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
