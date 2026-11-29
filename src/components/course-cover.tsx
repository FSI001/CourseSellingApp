import { cn } from "@/lib/cn";

function hashHue(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 360;
  }
  return hash;
}

export function CourseCover({
  slug,
  title,
  coverFileId,
  className,
}: {
  slug: string;
  title: string;
  coverFileId: string | null;
  className?: string;
}) {
  if (coverFileId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/api/files/${coverFileId}`} alt="" loading="lazy" className={className} />
    );
  }

  const hue = hashHue(slug || title);

  return (
    <div
      className={cn("relative flex items-center justify-center overflow-hidden", className)}
      style={{
        background: `radial-gradient(130% 130% at 15% 0%, hsl(${hue} 48% 24%) 0%, hsl(${hue} 30% 12%) 45%, #0d0d10 100%)`,
      }}
    >
      <span
        aria-hidden
        className="select-none text-6xl font-black tracking-tighter text-white/10"
      >
        {title.trim().charAt(0).toUpperCase() || "M"}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
    </div>
  );
}
