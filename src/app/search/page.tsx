import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { SearchFilters } from '@/components/search-filters'

interface SearchPageProps {
  searchParams: Promise<{ q?: string; city?: string; category?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, city, category } = await searchParams
  const supabase = await createClient()

  // 1. Ангиллуудын жагсаалтыг авах (Шүүлтүүрийн sidebar-д харуулна)
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  // 2. Бараа хайх query үүсгэх
  let query = supabase
    .from('products')
    .select('*, shops!inner(name, slug, location_city, status), categories(*)')
    .eq('status', 'active')
    .eq('shops.status', 'approved')

  // Ангиллын шүүлтүүр оруулах
  if (category) {
    // Хэрэв категорын slug байвал id-г олно
    const selectedCategory = categories?.find((c) => c.slug === category)
    if (selectedCategory) {
      query = query.eq('category_id', selectedCategory.id)
    }
  }

  // Байршлын шүүлтүүр оруулах
  if (city) {
    query = query.eq('shops.location_city', city)
  }

  // Түлхүүр үгийн хайлт оруулах (Барааны нэр эсвэл тайлбараас хайна)
  if (q) {
    query = query.ilike('name', `%${q}%`)
  }

  // Хайлтын үр дүнг ажиллуулах
  const { data: products, error } = await query.order('created_at', { ascending: false })

  if (error) {
    console.error('Хайлт хийхэд алдаа гарлаа:', error.message)
  }

  // Хайлтын шүүлтүүрт ашиглах хотуудын нэрс
  const CITIES = ['Сайншанд', 'Замын-Үүд', 'Хатанбулаг', 'Хөвсгөл', 'Өргөн', 'Улаанбаатар']

  return (
    <div className="bg-neutral-50 min-h-screen py-12 px-4">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-extrabold text-neutral-900 sm:text-3xl tracking-tight mb-8">
          Бүтээгдэхүүний хайлт
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <SearchFilters categories={categories || []} cities={CITIES} />
          </div>

          {/* Results Area */}
          <div className="lg:col-span-3">
            {/* Summary info */}
            <div className="mb-6 flex justify-between items-center text-sm text-neutral-500">
              <p>
                {products && products.length > 0
                  ? `Нийт ${products.length} бараа олдлоо`
                  : 'Илэрц олдсонгүй'}
              </p>
              {(q || city || category) && (
                <Link href="/search" className="font-semibold text-neutral-800 hover:underline">
                  Шүүлтүүрийг цэвэрлэх
                </Link>
              )}
            </div>

            {/* Results Grid */}
            {!products || products.length === 0 ? (
              <div className="text-center py-20 bg-white border border-neutral-100 rounded-3xl shadow-sm">
                <span className="text-5xl">🔍</span>
                <h3 className="mt-4 text-base font-bold text-neutral-950">Бараа олдсонгүй</h3>
                <p className="mt-1 text-sm text-neutral-500 max-w-xs mx-auto">
                  Та хайх үгээ өөрчлөх эсвэл шүүлтүүрээ цэвэрлэн дахин хайна уу.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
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
                        Дэлгүүр:{' '}
                        <span className="font-medium text-neutral-700">
                          {p.shops?.name || 'Нэргүй дэлгүүр'}
                        </span>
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
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
