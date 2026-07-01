import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
}

interface Product {
  id: string
  name: string
  price: number | null
  currency: string
  main_image_url: string | null
  slug: string
  shops: {
    name: string
    slug: string
    location_city: string
  } | null
}

interface Shop {
  id: string
  name: string
  slug: string
  description: string | null
  logo_url: string | null
  location_city: string
  location_area: string | null
}

export default async function Home() {
  const supabase = await createClient()

  // 1. Ангиллуудыг авах
  const { data: categoriesDb } = await supabase
    .from('categories')
    .select('id, name, slug, icon')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  // 2. Дэлгүүрүүдийг авах
  const { data: shopsDb } = await supabase
    .from('shops')
    .select('id, name, slug, description, logo_url, location_city, location_area')
    .eq('status', 'approved')
    .limit(3)

  // 3. Бараануудыг авах
  const { data: productsDb } = await supabase
    .from('products')
    .select('id, name, price, currency, main_image_url, slug, shops!inner(name, slug, location_city)')
    .eq('status', 'active')
    .eq('shops.status', 'approved')
    .limit(8)

  const categories = categoriesDb || []
  const shops = (shopsDb || []) as any as Shop[]
  const products = (productsDb || []) as any as Product[]

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-neutral-900 text-white py-20 sm:py-32 px-4">
        {/* Subtle background gradient pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#262626,transparent)]" />
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-neutral-800 opacity-20 blur-3xl" />
        
        <div className="relative mx-auto max-w-4xl text-center flex flex-col items-center">
          <span className="rounded-full bg-neutral-800 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-neutral-300 border border-neutral-700/50 uppercase">
            Дорноговь • Сайншанд
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl max-w-2xl bg-gradient-to-b from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
            Орон нутгийн бизнесүүдийг нэг дороос
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-neutral-400 max-w-xl font-normal leading-relaxed">
            Сайншанд дахь жижиг, дунд бизнесүүдийн бүтээгдэхүүний онлайн каталог. Хэрэгцээт бараагаа хайж олоод шууд холбогдоорой.
          </p>
          
          {/* Main Search Bar (Functional GET Form) */}
          <form action="/search" method="GET" className="mt-10 w-full max-w-2xl flex flex-col sm:flex-row gap-3 bg-neutral-800/80 p-2.5 rounded-2xl border border-neutral-700/50 backdrop-blur-md">
            <div className="flex flex-1 items-center gap-2 px-3">
              <svg className="h-5 w-5 text-neutral-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                name="q"
                placeholder="Бараа эсвэл дэлгүүр хайх..."
                className="w-full bg-transparent text-sm text-white placeholder-neutral-400 focus:outline-none py-2"
              />
            </div>
            
            <div className="h-px sm:h-8 w-full sm:w-px bg-neutral-700" />
            
            <div className="flex items-center gap-1.5 px-3">
              <svg className="h-5 w-5 text-neutral-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <select name="city" className="bg-transparent text-sm text-white focus:outline-none py-2 font-medium cursor-pointer pr-4">
                <option value="" className="bg-neutral-800 text-white">Бүх байршил</option>
                <option value="Сайншанд" className="bg-neutral-800 text-white">Сайншанд</option>
                <option value="Замын-Үүд" className="bg-neutral-800 text-white">Замын-Үүд</option>
              </select>
            </div>

            <button type="submit" className="rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-200 transition">
              Хайх
            </button>
          </form>
          
          {/* Trending Tags (Хурдан хайлтын үгс) */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs text-neutral-400">
            <span className="font-medium text-neutral-500">Түгээмэл хайлт:</span>
            <Link href="/search?q=Оймс" className="px-3.5 py-1.5 rounded-full bg-neutral-800/60 border border-neutral-700/50 hover:bg-neutral-800 hover:text-white transition">
              🧦 Тэмээний оймс
            </Link>
            <Link href="/search?q=Бялуу" className="px-3.5 py-1.5 rounded-full bg-neutral-800/60 border border-neutral-700/50 hover:bg-neutral-800 hover:text-white transition">
              🎂 Амтат бялуу
            </Link>
            <Link href="/search?q=Хэтэвч" className="px-3.5 py-1.5 rounded-full bg-neutral-800/60 border border-neutral-700/50 hover:bg-neutral-800 hover:text-white transition">
              💼 Арьсан хэтэвч
            </Link>
            <Link href="/search?q=Эсгий" className="px-3.5 py-1.5 rounded-full bg-neutral-800/60 border border-neutral-700/50 hover:bg-neutral-800 hover:text-white transition">
              🎁 Бэлэг дурсгал
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 bg-white px-4 border-b border-neutral-100">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl mb-8 text-center sm:text-left">Ангиллаар хайх</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/categories/${c.slug}`}
                className="group flex flex-col items-center justify-center p-6 bg-neutral-50 rounded-2xl border border-neutral-100 hover:bg-neutral-900 hover:border-neutral-900 text-center transition duration-300"
              >
                <span className="text-3xl group-hover:scale-110 transition duration-300">{c.icon || '📦'}</span>
                <span className="mt-3 text-sm font-semibold text-neutral-800 group-hover:text-white transition">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 bg-neutral-50 px-4">
        <div className="mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl">Шинээр нэмэгдсэн бараанууд</h2>
              <p className="mt-1 text-sm text-neutral-500">ШандМаркет-д шинээр тавигдсан бүтээгдэхүүнүүд.</p>
            </div>
            <Link
              href="/search"
              className="text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:underline"
            >
              Бүх барааг үзэх &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="group bg-white rounded-2xl border border-neutral-100/80 overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col h-full"
              >
                {/* Image Section */}
                <div className="relative aspect-square w-full bg-neutral-100 border-b border-neutral-100 flex items-center justify-center overflow-hidden">
                  {p.main_image_url ? (
                    <img
                      src={p.main_image_url}
                      alt={p.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-neutral-400 gap-2">
                      <span className="text-4xl">🛍️</span>
                      <span className="text-xs font-medium">Зураггүй</span>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    {p.shops?.location_city || 'Байршилгүй'}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-neutral-900 line-clamp-1 group-hover:text-neutral-700 transition">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-500">
                    Дэлгүүр: <span className="font-medium text-neutral-700">{p.shops?.name || 'Нэргүй дэлгүүр'}</span>
                  </p>
                  
                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-neutral-50">
                    <span className="text-base font-extrabold text-neutral-950">
                      {p.price ? `${Number(p.price).toLocaleString()} ${p.currency}` : 'Холбоо барих'}
                    </span>
                    <span className="text-xs font-semibold text-neutral-900 group-hover:underline flex items-center gap-0.5">
                      Харах
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Shops Section */}
      <section className="py-16 bg-white px-4 border-t border-neutral-100">
        <div className="mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl">Бизнес дэлгүүрүүд</h2>
              <p className="mt-1 text-sm text-neutral-500">Өөрийн хуудсаа үүсгэсэн орон нутгийн бизнесүүд.</p>
            </div>
            <Link
              href="/shops"
              className="text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:underline"
            >
              Бүх дэлгүүрийг үзэх &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 sm:grid-cols-6 justify-center">
            {shops.map((s) => (
              <Link
                key={s.id}
                href={`/shops/${s.slug}`}
                className="group flex flex-col items-center text-center p-4 rounded-2xl hover:bg-neutral-50 transition duration-300"
              >
                <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-full border border-neutral-200/80 bg-white flex items-center justify-center shadow-sm overflow-hidden group-hover:scale-105 group-hover:shadow-md transition duration-300">
                  {s.logo_url ? (
                    <img src={s.logo_url} alt={s.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl">🏢</span>
                  )}
                </div>
                <h3 className="mt-3 text-xs sm:text-sm font-bold text-neutral-900 line-clamp-1 group-hover:underline">
                  {s.name}
                </h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  {s.location_city}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
