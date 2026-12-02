export default function Loading() {
  return (
    <div className="page py-14 sm:py-16">
      <div className="mx-auto max-w-sm">
        <div className="card p-7">
          <div className="h-10 w-10 animate-pulse rounded-lg border border-line bg-surface-2" />
          <div className="mt-5 h-6 w-2/3 animate-pulse rounded bg-surface-2" />
          <div className="mt-2 h-4 w-full animate-pulse rounded bg-surface-2" />
          <div className="mt-6 space-y-4">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="h-10 animate-pulse rounded-lg bg-surface-2" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
