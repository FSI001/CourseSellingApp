const EMBED_PARAMS = new URLSearchParams({
  controls: "1",
  playsinline: "1",
  rel: "0",
  modestbranding: "1",
});

export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-black">
      <div className="relative aspect-video w-full">
        <iframe
          key={id}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${EMBED_PARAMS.toString()}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  );
}
