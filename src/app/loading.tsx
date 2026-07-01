export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Hero skeleton */}
      <div className="animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-neutral-200 mb-4" />
        <div className="h-4 w-96 rounded-lg bg-neutral-100 mb-8" />
      </div>

      {/* Category skeleton */}
      <div className="mb-12">
        <div className="h-6 w-32 rounded-lg bg-neutral-200 mb-4 animate-pulse" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl bg-neutral-100 p-6"
            >
              <div className="mx-auto h-10 w-10 rounded-full bg-neutral-200 mb-3" />
              <div className="mx-auto h-4 w-16 rounded bg-neutral-200" />
            </div>
          ))}
        </div>
      </div>

      {/* Product grid skeleton */}
      <div className="mb-12">
        <div className="h-6 w-40 rounded-lg bg-neutral-200 mb-4 animate-pulse" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl bg-white border border-neutral-100 overflow-hidden"
            >
              <div className="aspect-square bg-neutral-200" />
              <div className="p-4">
                <div className="h-4 w-3/4 rounded bg-neutral-200 mb-2" />
                <div className="h-3 w-1/2 rounded bg-neutral-100 mb-3" />
                <div className="h-5 w-1/3 rounded bg-neutral-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
