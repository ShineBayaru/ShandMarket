import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-neutral-500">
          © {new Date().getFullYear()} ShandMarket. Орон нутгийн бизнесүүдийн онлайн каталог.
        </p>
        <nav className="flex gap-6">
          <Link
            href="/help"
            className="text-sm text-neutral-500 transition hover:text-neutral-900"
          >
            Тусламж &amp; FAQ
          </Link>
          <Link
            href="/help#contact"
            className="text-sm text-neutral-500 transition hover:text-neutral-900"
          >
            Холбоо барих
          </Link>
          <Link
            href="/shops"
            className="text-sm text-neutral-500 transition hover:text-neutral-900"
          >
            Дэлгүүрүүд
          </Link>
        </nav>
      </div>
    </footer>
  )
}
