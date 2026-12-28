export default function AdminLoading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-44 animate-pulse rounded-lg bg-pine/10" />
          <div className="h-4 w-64 animate-pulse rounded-md bg-pine/8" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-full bg-pine/10" />
      </div>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-pine/8 bg-white p-4">
            <div className="h-3.5 w-24 rounded bg-pine/10" />
            <div className="mt-3 h-7 w-28 rounded bg-pine/12" />
            <div className="mt-3 h-3 w-32 rounded bg-pine/8" />
          </div>
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-pine/8 bg-white" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-56 animate-pulse rounded-2xl border border-pine/8 bg-white" />
        <div className="h-56 animate-pulse rounded-2xl border border-pine/8 bg-white" />
      </div>
    </div>
  );
}
