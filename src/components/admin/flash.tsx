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
      className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
        success
          ? "border-emerald-900/60 bg-emerald-950/30 text-emerald-200"
          : "border-red-900/60 bg-red-950/30 text-red-200"
      }`}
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
