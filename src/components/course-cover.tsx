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
        background: `radial-gradient(120% 120% at 18% 0%, hsl(${hue} 58% 93%) 0%, #f5f2ed 48%, #eae6df 100%)`,
      }}
    >
      <span
        aria-hidden
        className="absolute -right-14 -top-20 h-56 w-56 rounded-full border border-accent/15"
      />
      <span className="display relative select-none text-[5rem] leading-none text-accent/20">
        {initial}
      </span>
    </div>
  );
}
