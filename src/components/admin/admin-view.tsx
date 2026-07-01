'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState, Fragment } from 'react'
import Link from 'next/link'

interface Shop {
  id: string
  name: string
  slug: string
  description: string | null
  location_city: string
  location_area: string | null
  address: string | null
  phone: string
  email: string | null
  facebook_url: string | null
  instagram_url: string | null
  whatsapp_url: string | null
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  is_verified: boolean
  created_at: string
}

interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  sort_order: number
  is_active: boolean
}

interface Product {
  id: string
  name: string
  price: number | null
  currency: string
  status: string
  availability: string
  main_image_url: string | null
  description: string | null
  slug: string
  shops: {
    name: string
  } | null
  created_at: string
}

interface AdminViewProps {
  initialShops: Shop[]
  initialCategories: Category[]
  initialProducts: Product[]
}

export function AdminView({
  initialShops,
  initialCategories,
  initialProducts,
}: AdminViewProps) {
  const router = useRouter()
  const supabase = createClient()

  const [activeTab, setActiveTab] = useState<'shops' | 'products' | 'categories'>('shops')
  const [loading, setLoading] = useState<string | null>(null)

  // Дэлгэрэнгүйг нээх/хаах төлөвүүд (Expand states)
  const [expandedShops, setExpandedShops] = useState<string[]>([])
  const [expandedProducts, setExpandedProducts] = useState<string[]>([])

  // Category Form States
  const [catName, setCatName] = useState('')
  const [catSlug, setCatSlug] = useState('')
  const [catIcon, setCatIcon] = useState('📦')
  const [catSortOrder, setCatSortOrder] = useState('0')
  const [categoryError, setCategoryError] = useState<string | null>(null)

  // Статистик тооцоолох
  const pendingShopsCount = initialShops.filter(s => s.status === 'pending').length
  const approvedShopsCount = initialShops.filter(s => s.status === 'approved').length
  const verifiedShopsCount = initialShops.filter(s => s.is_verified).length
  const activeProductsCount = initialProducts.filter(p => p.status === 'active').length

  // Expand toggles
  function toggleShopExpand(id: string) {
    setExpandedShops(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  function toggleProductExpand(id: string) {
    setExpandedProducts(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  // Automatic Slug generation for Category
  function handleCatNameChange(val: string) {
    setCatName(val)
    const slug = val
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\u0400-\u04FF-]+/g, '')
      .replace(/--+/g, '-')
      .trim()
    setCatSlug(slug)
  }

  // Update Shop Status
  async function handleUpdateShopStatus(shopId: string, newStatus: string) {
    setLoading(shopId)
    const { error } = await supabase
      .from('shops')
      .update({ status: newStatus })
      .eq('id', shopId)

    if (error) {
      alert(`Алдаа гарлаа: ${error.message}`)
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  // Toggle Shop Verification
  async function handleToggleShopVerification(shopId: string, currentVerified: boolean) {
    setLoading(`${shopId}-verify`)
    const { error } = await supabase
      .from('shops')
      .update({ is_verified: !currentVerified })
      .eq('id', shopId)

    if (error) {
      alert(`Алдаа гарлаа: ${error.message}`)
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  // Update Product Status
  async function handleUpdateProductStatus(productId: string, newStatus: string) {
    setLoading(productId)
    const { error } = await supabase
      .from('products')
      .update({ status: newStatus })
      .eq('id', productId)

    if (error) {
      alert(`Алдаа гарлаа: ${error.message}`)
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  // Delete Product
  async function handleDeleteProduct(productId: string) {
    if (!confirm('Энэ бүтээгдэхүүнийг устгах уу?')) return
    setLoading(productId)
    const { error } = await supabase.from('products').delete().eq('id', productId)

    if (error) {
      alert(`Алдаа гарлаа: ${error.message}`)
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  // Add Category
  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault()
    setCategoryError(null)
    setLoading('category-add')

    const { error } = await supabase.from('categories').insert({
      name: catName,
      slug: catSlug,
      icon: catIcon,
      sort_order: parseInt(catSortOrder) || 0,
      is_active: true,
    })

    if (error) {
      setCategoryError(error.message)
    } else {
      setCatName('')
      setCatSlug('')
      setCatIcon('📦')
      setCatSortOrder('0')
      router.refresh()
    }
    setLoading(null)
  }

  // Delete Category
  async function handleDeleteCategory(catId: string, catName: string) {
    if (!confirm(`"${catName}" ангиллыг устгахдаа итгэлтэй байна уу?`)) return
    setLoading(catId)
    const { error } = await supabase.from('categories').delete().eq('id', catId)

    if (error) {
      alert(`Алдаа гарлаа: ${error.message}`)
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-6 mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">Админ хяналтын самбар</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Бүртгэлтэй дэлгүүрүүд, бараа бүтээгдэхүүн болон категориудыг хянах нэгдсэн систем.
        </p>
      </div>

      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Нийт дэлгүүр</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="text-3xl font-bold text-neutral-900">{initialShops.length}</p>
            <p className="text-xs text-neutral-500 font-medium">Approved: {approvedShopsCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm relative overflow-hidden">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Шинэ хүсэлт (Pending)</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className={`text-3xl font-bold ${pendingShopsCount > 0 ? 'text-amber-600' : 'text-neutral-900'}`}>
              {pendingShopsCount}
            </p>
            {pendingShopsCount > 0 && (
              <span className="animate-ping absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-amber-500 opacity-75" />
            )}
          </div>
        </div>

        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Баталгаажсан бизнес</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{verifiedShopsCount}</p>
        </div>

        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Нийт бараа</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="text-3xl font-bold text-neutral-900">{initialProducts.length}</p>
            <p className="text-xs text-emerald-600 font-semibold">Идэвхтэй: {activeProductsCount}</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-neutral-200 mb-6">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('shops')}
            className={`pb-4 text-sm font-semibold border-b-2 transition ${
              activeTab === 'shops'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Дэлгүүрүүд ({initialShops.length})
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-4 text-sm font-semibold border-b-2 transition ${
              activeTab === 'products'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Бараанууд ({initialProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`pb-4 text-sm font-semibold border-b-2 transition ${
              activeTab === 'categories'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Категориуд ({initialCategories.length})
          </button>
        </nav>
      </div>

      {/* Tab Contents */}

      {/* SHOPS TAB */}
      {activeTab === 'shops' && (
        <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="px-6 py-4">Дэлгүүрийн нэр</th>
                  <th className="px-6 py-4">Холбоо барих</th>
                  <th className="px-6 py-4">Байршил</th>
                  <th className="px-6 py-4">Төлөв</th>
                  <th className="px-6 py-4">Батламж</th>
                  <th className="px-6 py-4 text-right">Үйлдэл</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {initialShops.map((s) => {
                  const isExpanded = expandedShops.includes(s.id)
                  return (
                    <Fragment key={s.id}>
                      <tr className="hover:bg-neutral-50/50 transition text-sm border-b border-neutral-100/50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleShopExpand(s.id)}
                              className="text-neutral-400 hover:text-neutral-900 text-xs font-semibold mr-1.5"
                            >
                              {isExpanded ? '▼' : '▶'}
                            </button>
                            <div>
                              <p className="font-bold text-neutral-900">{s.name}</p>
                              <p className="text-[11px] text-neutral-400">slug: {s.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-neutral-800 font-medium">{s.phone}</p>
                          <p className="text-xs text-neutral-400">{s.email || '-'}</p>
                        </td>
                        <td className="px-6 py-4 text-neutral-600">{s.location_city}</td>
                        <td className="px-6 py-4">
                          {s.status === 'approved' && (
                            <span className="inline-flex rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700 border border-green-200">Идэвхтэй</span>
                          )}
                          {s.status === 'pending' && (
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200">Хүлээгдэж буй</span>
                          )}
                          {s.status === 'rejected' && (
                            <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 border border-red-200">Татгалзсан</span>
                          )}
                          {s.status === 'suspended' && (
                            <span className="inline-flex rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-600 border border-neutral-200">Зогсоосон</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleToggleShopVerification(s.id, s.is_verified)}
                            disabled={loading === `${s.id}-verify`}
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition ${
                              s.is_verified
                                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                : 'bg-neutral-50 text-neutral-500 border-neutral-200 hover:bg-neutral-100'
                            }`}
                          >
                            {s.is_verified ? 'Баталгаажсан ✓' : 'Баталгаажуулах'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {s.status !== 'approved' && (
                              <button
                                onClick={() => handleUpdateShopStatus(s.id, 'approved')}
                                disabled={loading === s.id}
                                className="bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                              >
                                Зөвшөөрөх
                              </button>
                            )}
                            {s.status === 'pending' && (
                              <button
                                onClick={() => handleUpdateShopStatus(s.id, 'rejected')}
                                disabled={loading === s.id}
                                className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                              >
                                Татгалзах
                              </button>
                            )}
                            {s.status === 'approved' && (
                              <button
                                onClick={() => handleUpdateShopStatus(s.id, 'suspended')}
                                disabled={loading === s.id}
                                className="bg-neutral-100 text-neutral-700 border border-neutral-200 hover:bg-neutral-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                              >
                                Түр зогсоох
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {/* Expanded Details Row */}
                      {isExpanded && (
                        <tr className="bg-neutral-50/50">
                          <td colSpan={6} className="px-8 py-5 border-b border-neutral-100">
                            <div className="flex flex-col gap-3 text-sm text-neutral-700">
                              <div>
                                <span className="font-bold text-neutral-900 block mb-1">Дэлгүүрийн тайлбар:</span>
                                <p className="text-neutral-600 bg-white p-3 border border-neutral-100 rounded-xl leading-relaxed">
                                  {s.description || 'Тайбар бичигдээгүй.'}
                                </p>
                              </div>
                              <div className="grid grid-cols-2 gap-4 mt-2">
                                <div>
                                  <span className="font-bold text-neutral-900 block">Дэлгэрэнгүй хаяг:</span>
                                  <p className="text-neutral-600 text-xs mt-0.5">
                                    {s.location_area ? `${s.location_area}, ` : ''}{s.address || 'Тодорхойгүй'}
                                  </p>
                                </div>
                                <div>
                                  <span className="font-bold text-neutral-900 block">Сошиал холбоосууд:</span>
                                  <div className="flex flex-wrap gap-3 mt-1.5">
                                    {s.facebook_url && <a href={s.facebook_url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">Facebook</a>}
                                    {s.instagram_url && <a href={s.instagram_url} target="_blank" rel="noreferrer" className="text-xs text-pink-600 hover:underline">Instagram</a>}
                                    {s.whatsapp_url && <a href={s.whatsapp_url} target="_blank" rel="noreferrer" className="text-xs text-emerald-600 hover:underline">WhatsApp</a>}
                                    {!s.facebook_url && !s.instagram_url && !s.whatsapp_url && <span className="text-xs text-neutral-400">Байхгүй</span>}
                                  </div>
                                </div>
                              </div>
                              <div className="pt-3 border-t border-neutral-100/50 flex justify-between items-center mt-2">
                                <span className="text-[11px] text-neutral-400">Бүртгүүлсэн огноо: {new Date(s.created_at).toLocaleString()}</span>
                                <Link
                                  href={`/shops/${s.slug}`}
                                  target="_blank"
                                  className="text-xs font-bold text-neutral-900 hover:underline flex items-center gap-0.5"
                                >
                                  Дэлгүүрийн вэб хуудас руу шилжих ↗
                                </Link>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="px-6 py-4">Бүтээгдэхүүн</th>
                  <th className="px-6 py-4">Борлуулагч</th>
                  <th className="px-6 py-4">Үнэ</th>
                  <th className="px-6 py-4">Төлөв</th>
                  <th className="px-6 py-4 text-right">Үйлдэл</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {initialProducts.map((p) => {
                  const isExpanded = expandedProducts.includes(p.id)
                  return (
                    <Fragment key={p.id}>
                      <tr className="hover:bg-neutral-50/50 transition text-sm border-b border-neutral-100/50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleProductExpand(p.id)}
                              className="text-neutral-400 hover:text-neutral-900 text-xs font-semibold mr-1.5"
                            >
                              {isExpanded ? '▼' : '▶'}
                            </button>
                            {p.main_image_url && (
                              <img src={p.main_image_url} alt={p.name} className="h-8 w-8 rounded-lg object-cover bg-neutral-100 border border-neutral-200 mr-1.5" />
                            )}
                            <div>
                              <p className="font-bold text-neutral-900">{p.name}</p>
                              <p className="text-[11px] text-neutral-400">Үүссэн: {new Date(p.created_at).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-neutral-700 font-medium">{p.shops?.name || '-'}</td>
                        <td className="px-6 py-4 font-bold text-neutral-900">
                          {p.price ? `${Number(p.price).toLocaleString()} ${p.currency}` : 'Холбоо барих'}
                        </td>
                        <td className="px-6 py-4">
                          {p.status === 'active' && (
                            <span className="inline-flex rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700 border border-green-200">Идэвхтэй</span>
                          )}
                          {p.status === 'draft' && (
                            <span className="inline-flex rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-600 border border-neutral-200">Ноорог</span>
                          )}
                          {p.status === 'pending' && (
                            <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">Хянагдаж буй</span>
                          )}
                          {p.status === 'rejected' && (
                            <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 border border-red-200">Татгалзсан</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {p.status !== 'active' && (
                              <button
                                onClick={() => handleUpdateProductStatus(p.id, 'active')}
                                disabled={loading === p.id}
                                className="bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                              >
                                Идэвхжүүлэх
                              </button>
                            )}
                            {p.status === 'active' && (
                              <button
                                onClick={() => handleUpdateProductStatus(p.id, 'draft')}
                                disabled={loading === p.id}
                                className="bg-neutral-100 text-neutral-700 border border-neutral-200 hover:bg-neutral-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                              >
                                Ноороглох
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              disabled={loading === p.id}
                              className="text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-50 px-2"
                            >
                              Устгах
                            </button>
                          </div>
                        </td>
                      </tr>
                      {/* Expanded Product Details Row */}
                      {isExpanded && (
                        <tr className="bg-neutral-50/50">
                          <td colSpan={5} className="px-8 py-5 border-b border-neutral-100">
                            <div className="flex flex-col sm:flex-row gap-6 text-sm text-neutral-700">
                              {/* Large Image Preview */}
                              <div className="h-32 w-32 shrink-0 bg-neutral-100 border border-neutral-200 rounded-xl overflow-hidden flex items-center justify-center">
                                {p.main_image_url ? (
                                  <img src={p.main_image_url} alt={p.name} className="h-full w-full object-cover" />
                                ) : (
                                  <span className="text-3xl text-neutral-400">🖼️</span>
                                )}
                              </div>
                              
                              <div className="flex-1 flex flex-col gap-2">
                                <div>
                                  <span className="font-bold text-neutral-900 block mb-0.5">Бүтээгдэхүүний тайлбар:</span>
                                  <p className="text-neutral-600 leading-relaxed bg-white p-3 border border-neutral-100 rounded-xl">
                                    {p.description || 'Тайлбар бичигдээгүй.'}
                                  </p>
                                </div>
                                <div className="mt-1">
                                  <span className="font-bold text-neutral-900">Боломжит төлөв:</span>
                                  <span className="ml-1 text-neutral-600">
                                    {p.availability === 'in_stock' && 'Бэлэн байгаа (In Stock)'}
                                    {p.availability === 'out_of_stock' && 'Дууссан (Out of Stock)'}
                                    {p.availability === 'contact_seller' && 'Холбоо барих / Үнэ тохирох'}
                                  </span>
                                </div>
                                <div className="pt-3 border-t border-neutral-100/50 flex justify-between items-center mt-2">
                                  <span className="text-[11px] text-neutral-400">Холбогдох slug: {p.slug}</span>
                                  <Link
                                    href={`/products/${p.slug}`}
                                    target="_blank"
                                    className="text-xs font-bold text-neutral-900 hover:underline flex items-center gap-0.5"
                                  >
                                    Барааны вэб хуудас руу шилжих ↗
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Categories List */}
          <div className="lg:col-span-2 bg-white border border-neutral-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-neutral-100">
              <h2 className="font-bold text-neutral-900 text-base">Идэвхтэй категориуд</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-semibold text-xs uppercase tracking-wider">
                    <th className="px-6 py-3">Икон</th>
                    <th className="px-6 py-3">Категори</th>
                    <th className="px-6 py-3">Эрэмбэ</th>
                    <th className="px-6 py-3 text-right">Үйлдэл</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {initialCategories.map((c) => (
                    <tr key={c.id} className="hover:bg-neutral-50/50 transition text-sm">
                      <td className="px-6 py-3 text-2xl">{c.icon || '📦'}</td>
                      <td className="px-6 py-3">
                        <p className="font-semibold text-neutral-900">{c.name}</p>
                        <p className="text-xs text-neutral-400">slug: {c.slug}</p>
                      </td>
                      <td className="px-6 py-3 text-neutral-600">{c.sort_order}</td>
                      <td className="px-6 py-3 text-right">
                        <button
                          onClick={() => handleDeleteCategory(c.id, c.name)}
                          disabled={loading === c.id}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          Устгах
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Category Form */}
          <div className="lg:col-span-1 bg-white p-6 border border-neutral-100 rounded-2xl shadow-sm h-fit">
            <h2 className="font-bold text-neutral-900 text-base mb-4 border-b border-neutral-100 pb-3">Шинэ ангилал нэмэх</h2>

            {categoryError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 border border-red-100 text-xs text-red-600">
                Алдаа: {categoryError}
              </div>
            )}

            <form onSubmit={handleAddCategory} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="catName" className="text-xs font-semibold text-neutral-600">Ангиллын нэр</label>
                <input
                  id="catName"
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => handleCatNameChange(e.target.value)}
                  placeholder="Жишээ нь: Ноос Ноолуур"
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="catSlug" className="text-xs font-semibold text-neutral-600">URL Slug (Автомат)</label>
                <input
                  id="catSlug"
                  type="text"
                  required
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="wool-cashmere"
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none bg-neutral-50 text-neutral-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="catIcon" className="text-xs font-semibold text-neutral-600">Икон (Emoji)</label>
                  <input
                    id="catIcon"
                    type="text"
                    required
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    placeholder="🧣"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-center focus:border-neutral-900 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="catOrder" className="text-xs font-semibold text-neutral-600">Эрэмбэ</label>
                  <input
                    id="catOrder"
                    type="number"
                    required
                    value={catSortOrder}
                    onChange={(e) => setCatSortOrder(e.target.value)}
                    placeholder="1"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-center focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading === 'category-add'}
                className="mt-4 rounded-xl bg-neutral-900 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-neutral-800 transition disabled:opacity-50"
              >
                {loading === 'category-add' ? 'Нэмж байна...' : 'Ангилал нэмэх'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
