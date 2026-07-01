import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  // Нэвтэрсэн хэрэглэгчийн мэдээллийг авах (Самбар статистикт хэрэгтэй)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 1. Бүтээгдэхүүний дэлгэрэнгүйг дэлгүүр болон категорийн хамт авах
  // (Зөвхөн approved дэлгүүрийн барааг авна, эсвэл өөрөө эзэн нь бол шалгалтгүй)
  const { data: product } = await supabase
    .from('products')
    .select('*, shops(*), categories(*)')
    .eq('slug', slug)
    .maybeSingle()

  if (!product) {
    notFound()
  }

  // Дэлгүүр батлагдсан эсэх болон эзэмшигчийг шалгах
  const isOwner = user && product.shops?.owner_id === user.id
  if (product.shops?.status !== 'approved' && !isOwner) {
    notFound()
  }

  // 2. СТАТИСТИК/АНАЛИТИКС: Бараа үзсэн тоог бүртгэх (Phase 8 - Analytics view tracking)
  // (Хэрэв өөрийнхөө барааг үзэж байгаа бол статистикт тооцохгүй байх нь зөв)
  if (!isOwner) {
    // Background-д ажиллаж дуусна
    supabase.from('analytics_events').insert({
      event_type: 'product_view',
      shop_id: product.shop_id,
      product_id: product.id,
      user_id: user?.id || null,
    }).then(({ error }) => {
      if (error) console.error('Статистик хадгалахад алдаа гарлаа:', error.message)
    })
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-12 px-4">
      <div className="mx-auto max-w-5xl">
        
        {/* Breadcrumbs */}
        <nav className="flex gap-2 text-xs font-semibold text-neutral-500 mb-6">
          <Link href="/" className="hover:text-neutral-900 transition">Нүүр</Link>
          <span>/</span>
          {product.categories && (
            <>
              <Link href={`/categories/${product.categories.slug}`} className="hover:text-neutral-900 transition">
                {product.categories.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-neutral-800 line-clamp-1">{product.name}</span>
        </nav>

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white p-6 sm:p-10 border border-neutral-100 rounded-3xl shadow-sm">
          
          {/* Image Section */}
          <div className="relative aspect-square w-full bg-neutral-50 border border-neutral-200/50 rounded-2xl overflow-hidden flex items-center justify-center shadow-inner">
            {product.main_image_url ? (
              <img
                src={product.main_image_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="text-center text-neutral-400 flex flex-col items-center gap-2">
                <span className="text-6xl">🛍️</span>
                <span className="text-sm font-semibold">Энэ бараанд зураг ороогүй байна</span>
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="flex flex-col h-full justify-between">
            <div>
              {/* Availability tag */}
              <div className="flex items-center gap-2 mb-4">
                {product.availability === 'in_stock' && (
                  <span className="inline-flex rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700 border border-green-200">
                    Бэлэн байгаа
                  </span>
                )}
                {product.availability === 'out_of_stock' && (
                  <span className="inline-flex rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-600 border border-neutral-200">
                    Дууссан
                  </span>
                )}
                {product.availability === 'contact_seller' && (
                  <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200">
                    Үнэ тохирох
                  </span>
                )}
              </div>

              {/* Title & Price */}
              <h1 className="text-2xl font-extrabold text-neutral-900 sm:text-3xl tracking-tight leading-tight">
                {product.name}
              </h1>
              
              <p className="mt-4 text-3xl font-black text-neutral-950">
                {product.price ? `${Number(product.price).toLocaleString()} ${product.currency}` : 'Үнэ тохиролцоно'}
              </p>

              {/* Description */}
              <div className="mt-6 border-t border-neutral-100 pt-6">
                <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider mb-2">Бүтээгдэхүүний тайлбар</h3>
                <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-wrap">
                  {product.description || 'Бүтээгдэхүүний дэлгэрэнгүй тайлбар ороогүй байна.'}
                </p>
              </div>
            </div>

            {/* Seller Contact Card (Phase 6) */}
            <div className="mt-10 border-t border-neutral-100 pt-6 bg-neutral-50/50 p-5 rounded-2xl border border-neutral-100">
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Борлуулагч дэлгүүр</span>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-xl shadow-sm shrink-0">
                  🏢
                </div>
                <div>
                  <Link href={`/shops/${product.shops?.slug}`} className="font-bold text-neutral-900 hover:text-neutral-700 hover:underline">
                    {product.shops?.name || 'Нэргүй дэлгүүр'}
                  </Link>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    📍 {product.shops?.location_city} • {product.shops?.location_area || 'Төв хэсэг'}
                  </p>
                </div>
              </div>

              {/* Contact Call-to-Actions */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <a
                  href={`tel:${product.shops?.phone}`}
                  className="flex-1 rounded-xl bg-neutral-900 py-3.5 px-4 text-center text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition flex items-center justify-center gap-2"
                >
                  <span>📞</span> Шууд залгах ({product.shops?.phone})
                </a>

                {product.shops?.whatsapp_url && (
                  <a
                    href={product.shops.whatsapp_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-neutral-200 bg-white py-3.5 px-4 text-center text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition flex items-center justify-center gap-2"
                  >
                    <span>💬</span> WhatsApp чат
                  </a>
                )}
                
                {product.shops?.facebook_url && (
                  <a
                    href={product.shops.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-neutral-200 bg-white py-3.5 px-4 text-center text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition flex items-center justify-center gap-2"
                    title="Facebook хуудас"
                  >
                    <span>👥</span> Facebook
                  </a>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
