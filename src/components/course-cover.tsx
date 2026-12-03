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

  // Warm the hue into the amber band so generated covers belong to the palette.
  const hue = 24 + (hashHue(slug || title) % 22);
  const initial = title.trim().charAt(0).toUpperCase() || "M";

  return (
    <div
      className={cn("relative flex items-center justify-center overflow-hidden", className)}
      style={{
        background: `radial-gradient(120% 120% at 18% 0%, hsl(${hue} 58% 20%) 0%, #14100c 48%, #0a0907 100%)`,
      }}
    >
      <span
        aria-hidden
        className="absolute -right-12 -top-16 h-52 w-52 rounded-full border border-accent/20"
      />
      <span
        aria-hidden
        className="absolute -bottom-20 -left-12 h-60 w-60 rounded-full border border-accent/10"
      />
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <span
        aria-hidden
        className="display relative select-none text-[5.5rem] leading-none tracking-tight text-accent/25"
      >
        {initial}
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent"
      />
    </div>
  );
}
