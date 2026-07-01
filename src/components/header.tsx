import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { LogoutButton } from '@/components/logout-button'

export async function Header() {
  const supabase = await createClient()

  // 1. Хэрэглэгчийг авах
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 2. Дээд цэсний категориудын жагсаалтыг авах
  const { data: categories } = await supabase
    .from('categories')
    .select('name, slug, icon')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  return (
    <header className="border-b border-neutral-200 bg-white sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-black text-neutral-900 tracking-tight flex items-center gap-1.5">
          <span>🛍️</span> ShandMarket
        </Link>

        <nav className="flex items-center gap-6">
          {/* Categories Dropdown (CSS Hover) */}
          <div className="relative group py-2">
            <button className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900 flex items-center gap-1 focus:outline-none">
              Ангилал
              <svg className="h-3.5 w-3.5 text-neutral-400 group-hover:text-neutral-700 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className="absolute left-0 mt-2 w-52 rounded-2xl bg-white border border-neutral-100/80 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 py-2.5">
              <Link
                href="/categories"
                className="block px-4 py-2 text-xs font-bold text-neutral-400 hover:text-neutral-900 uppercase tracking-wider border-b border-neutral-50 mb-1"
              >
                Бүх ангилал харах
              </Link>
              {categories && categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 font-medium transition"
                >
                  <span className="text-base">{c.icon || '📦'}</span>
                  <span>{c.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/shops"
            className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
          >
            Дэлгүүрүүд
          </Link>
          <Link
            href="/search"
            className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
          >
            Хайлт
          </Link>

          {user ? (
            <div className="flex items-center gap-4">
              {(user.app_metadata?.role === 'admin' || user.user_metadata?.role === 'admin') ? (
                <Link
                  href="/admin"
                  className="text-sm font-bold text-blue-600 transition hover:text-blue-800"
                >
                  Админ самбар
                </Link>
              ) : (user.app_metadata?.role === 'seller' || user.user_metadata?.role === 'seller') ? (
                <Link
                  href="/seller"
                  className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
                >
                  Хяналтын самбар
                </Link>
              ) : null}
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
              >
                Нэвтрэх
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
              >
                Бүртгүүлэх
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
