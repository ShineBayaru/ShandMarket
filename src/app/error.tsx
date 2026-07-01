'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <svg
            className="h-10 w-10 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-neutral-900">
          Алдаа гарлаа
        </h2>
        <p className="mt-3 text-sm text-neutral-500 max-w-md">
          Уучлаарай, ямар нэгэн техникийн алдаа гарлаа. Дахин оролдож үзнэ үү.
        </p>
        {error.digest && (
          <p className="mt-2 text-xs text-neutral-400">
            Алдааны код: {error.digest}
          </p>
        )}
        <button
          onClick={reset}
          className="mt-6 rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-neutral-900/20 transition hover:bg-neutral-800"
        >
          Дахин оролдох
        </button>
      </div>
    </div>
  )
}
