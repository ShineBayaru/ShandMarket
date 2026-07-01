export default function ShopsLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="h-8 w-48 rounded-lg bg-neutral-200 mb-8 animate-pulse" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl bg-white border border-neutral-100 p-6"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 rounded-2xl bg-neutral-200" />
              <div className="flex-1">
                <div className="h-5 w-3/4 rounded bg-neutral-200 mb-2" />
                <div className="h-3 w-1/2 rounded bg-neutral-100" />
              </div>
            </div>
            <div className="h-3 w-full rounded bg-neutral-100 mb-2" />
            <div className="h-3 w-2/3 rounded bg-neutral-100" />
          </div>
        ))}
      </div>
    </div>
  )
}
