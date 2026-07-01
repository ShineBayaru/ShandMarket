import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ShopDetailPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  // Нэвтэрсэн хэрэглэгчийн мэдээллийг авах (Хувийн preview хийхэд хэрэгтэй)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 1. Дэлгүүрийн мэдээлэл авах
  const { data: shop } = await supabase
    .from('shops')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (!shop) {
    notFound()
  }

  // Зөвшөөрөгдөөгүй дэлгүүрийг зөвхөн эзэмшигч нь харж болно
  const isOwner = user && shop.owner_id === user.id
  if (shop.status !== 'approved' && !isOwner) {
    notFound()
  }

  // 2. Дэлгүүрийн идэвхтэй бараануудыг авах
  // (Хэрэв эзэмшигч өөрөө үзэж байгаа бол ноорог бараануудыг нь бас харуулж болно, гэхдээ MVP-д зөвхөн active бараанууд)
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('shop_id', shop.id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  return (
    <div className="bg-neutral-50 min-h-screen pb-16">
      {/* Shop Cover & Header Banner */}
      <div className="relative bg-neutral-900 text-white py-16 px-4">
        {/* Cover pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,#262626,transparent)] opacity-80" />
        <div className="relative mx-auto max-w-6xl flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-end">
            {/* Logo — дэлгүүрийн жинхэнэ лого харуулах */}
            <div className="h-24 w-24 rounded-3xl bg-white border border-neutral-800/20 flex items-center justify-center shadow-xl shrink-0 overflow-hidden">
              {shop.logo_url ? (
                <img src={shop.logo_url} alt={shop.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-4xl">🏢</span>
              )}
            </div>
            
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2.5">
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{shop.name}</h1>
                {shop.is_verified && (
                  <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-400 border border-blue-400/20">
                    Баталгаажсан
                  </span>
                )}
              </div>
              <p className="mt-2 text-neutral-400 font-medium">
                📍 {shop.location_city} • {shop.location_area || 'Төв хэсэг'} • {shop.address || 'Хаяг тодорхойгүй'}
              </p>
            </div>
          </div>

          {/* Shop Contact Card */}
          <div className="w-full md:w-auto self-center md:self-auto bg-neutral-800/80 p-4 border border-neutral-700/30 rounded-2xl backdrop-blur-sm text-sm shrink-0 flex flex-col gap-2">
            <div>
              <span className="text-xs text-neutral-500 font-semibold uppercase">Холбоо барих утас</span>
              <p className="font-bold text-base text-neutral-100">{shop.phone}</p>
            </div>
            {shop.working_hours && (
              <div>
                <span className="text-xs text-neutral-500 font-semibold uppercase">Цагийн хуваарь</span>
                <p className="text-neutral-300 font-medium">{shop.working_hours}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto max-w-6xl px-4 mt-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar: Shop description and Socials */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white p-6 border border-neutral-100 rounded-2xl shadow-sm">
            <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wider mb-3">Дэлгүүрийн тухай</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              {shop.description || 'Тайлбар оруулаагүй байна.'}
            </p>
            
            {/* Social Links */}
            {(shop.facebook_url || shop.instagram_url || shop.whatsapp_url) && (
              <div className="border-t border-neutral-100 pt-4 mt-4 flex flex-col gap-2.5">
                <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Нийгмийн сүлжээ</h3>
                {shop.facebook_url && (
                  <a
                    href={shop.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:underline flex items-center gap-1.5"
                  >
                    <span>👥</span> Facebook Хуудас
                  </a>
                )}
                {shop.instagram_url && (
                  <a
                    href={shop.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:underline flex items-center gap-1.5"
                  >
                    <span>📸</span> Instagram Профайл
                  </a>
                )}
                {shop.whatsapp_url && (
                  <a
                    href={shop.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:underline flex items-center gap-1.5"
                  >
                    <span>💬</span> WhatsApp чат
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3">
          <h2 className="text-lg font-bold text-neutral-900 mb-6">Бүх бүтээгдэхүүнүүд ({products?.length || 0})</h2>

          {!products || products.length === 0 ? (
            <div className="text-center py-20 bg-white border border-dashed border-neutral-200 rounded-3xl">
              <svg className="mx-auto h-12 w-12 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <h3 className="mt-4 text-sm font-semibold text-neutral-900">Бүтээгдэхүүн байхгүй</h3>
              <p className="mt-1 text-sm text-neutral-500">Энэ дэлгүүрт одоогоор идэвхтэй бараа байршаагүй байна.</p>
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
                    <h3 className="text-base font-bold text-neutral-900 line-clamp-1 group-hover:text-neutral-700 transition">
                      {p.name}
                    </h3>
                    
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
  )
}
