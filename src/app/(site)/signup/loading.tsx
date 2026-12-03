export default function Loading() {
  return (
    <div className="page flex min-h-[70vh] items-center justify-center py-20" aria-busy="true">
      <div className="w-full max-w-[22rem]">
        <div className="card p-8">
          <div className="skeleton h-10 w-10 rounded-xl" />
          <div className="skeleton mt-5 h-6 w-2/3 rounded" />
          <div className="skeleton mt-2 h-4 w-full rounded" />
          <div className="mt-6 space-y-4">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="skeleton h-[42px] rounded-xl" />
            ))}
            <div className="skeleton h-10 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
