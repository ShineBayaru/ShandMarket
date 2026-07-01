export default function SearchLoading() {
  return (
    <div className="bg-neutral-50 min-h-screen py-12 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="h-8 w-56 rounded-lg bg-neutral-200 mb-8 animate-pulse" />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar skeleton */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 border border-neutral-100 rounded-2xl animate-pulse">
              <div className="h-10 w-full rounded-lg bg-neutral-200 mb-4" />
              <div className="h-4 w-24 rounded bg-neutral-200 mb-3" />
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-8 w-full rounded-lg bg-neutral-100" />
                ))}
              </div>
            </div>
          </div>

          {/* Results skeleton */}
          <div className="lg:col-span-3">
            <div className="h-4 w-32 rounded bg-neutral-200 mb-6 animate-pulse" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl bg-white border border-neutral-100 overflow-hidden"
                >
                  <div className="aspect-square bg-neutral-200" />
                  <div className="p-5">
                    <div className="h-3 w-16 rounded bg-neutral-200 mb-2" />
                    <div className="h-4 w-3/4 rounded bg-neutral-200 mb-2" />
                    <div className="h-3 w-1/2 rounded bg-neutral-100 mb-4" />
                    <div className="h-5 w-1/3 rounded bg-neutral-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
