import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100">
          <span className="text-4xl">🔍</span>
        </div>
        <h2 className="text-2xl font-bold text-neutral-900">
          Хуудас олдсонгүй
        </h2>
        <p className="mt-3 text-sm text-neutral-500 max-w-md">
          Уучлаарай, таны хайж байгаа хуудас олдсонгүй. Хуудас устсан эсвэл хаяг буруу байж болзошгүй.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-neutral-900/20 transition hover:bg-neutral-800"
          >
            Нүүр хуудас руу буцах
          </Link>
          <Link
            href="/search"
            className="rounded-xl border border-neutral-200 px-6 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
          >
            Хайлт хийх
          </Link>
        </div>
      </div>
    </div>
  )
}
