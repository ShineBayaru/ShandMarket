import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ slug: string }>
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
    location_city: string;
    status: string;
  } | null
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  // 1. Ангиллын мэдээллийг авах
  const { data: category } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (!category) {
    notFound()
  }

  // 2. Тухайн ангиллын баталгаажсан дэлгүүрүүдийн идэвхтэй бараануудыг авах
  const { data: productsData } = await supabase
    .from('products')
    .select('id, name, price, currency, main_image_url, slug, shops!inner(name, slug, location_city, status)')
    .eq('category_id', category.id)
    .eq('status', 'active')
    .eq('shops.status', 'approved')
    .order('created_at', { ascending: false })

  const products = productsData as any as Product[]

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Category Header */}
      <div className="border-b border-neutral-100 pb-8 mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <span className="text-3xl sm:text-4xl">{category.icon || '📦'}</span>
            <h1 className="text-2xl font-extrabold text-neutral-900 sm:text-3xl">{category.name}</h1>
          </div>
          {category.description && (
            <p className="mt-2 text-sm text-neutral-500">{category.description}</p>
          )}
        </div>
        
        <div className="text-xs font-semibold text-neutral-500 bg-neutral-100 px-3 py-1.5 rounded-lg self-center sm:self-auto">
          Нийт: {products?.length || 0} бүтээгдэхүүн
        </div>
      </div>

      {/* Products Grid */}
      {!products || products.length === 0 ? (
        <div className="text-center py-20 bg-white border border-dashed border-neutral-200 rounded-3xl">
          <svg className="mx-auto h-12 w-12 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="mt-4 text-sm font-semibold text-neutral-900">Бүтээгдэхүүн олдсонгүй</h3>
          <p className="mt-1 text-sm text-neutral-500">Энэ ангилалд одоогоор идэвхтэй бараа байхгүй байна.</p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition"
            >
              Нүүр хуудас руу буцах
            </Link>
          </div>
        </div>
      ) : (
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
  )
}
