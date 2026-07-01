'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Category {
  id: string
  name: string
}

interface Product {
  id: string
  name: string
  price: number | null
  currency: string
  status: string
  availability: string
  main_image_url: string | null
  category_id: string | null
  created_at: string
}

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
}

interface DashboardViewProps {
  shop: Shop
  products: Product[]
  categories: Category[]
}

export function DashboardView({ shop, products, categories }: DashboardViewProps) {
  const router = useRouter()
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<'products' | 'settings'>('products')
  const [loading, setLoading] = useState<string | null>(null)
  
  // Settings tab states
  const [name, setName] = useState(shop.name)
  const [description, setDescription] = useState(shop.description || '')
  const [phone, setPhone] = useState(shop.phone)
  const [email, setEmail] = useState(shop.email || '')
  const [locationCity, setLocationCity] = useState(shop.location_city)
  const [locationArea, setLocationArea] = useState(shop.location_area || '')
  const [address, setAddress] = useState(shop.address || '')
  const [facebookUrl, setFacebookUrl] = useState(shop.facebook_url || '')
  const [instagramUrl, setInstagramUrl] = useState(shop.instagram_url || '')
  const [whatsappUrl, setWhatsappUrl] = useState(shop.whatsapp_url || '')
  const [settingsSuccess, setSettingsSuccess] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)

  // Toggle product status (active <-> inactive)
  async function handleToggleStatus(productId: string, currentStatus: string) {
    setLoading(productId)
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
    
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

  // Delete product
  async function handleDeleteProduct(productId: string, productName: string) {
    if (!confirm(`"${productName}" бүтээгдэхүүнийг устгахдаа итгэлтэй байна уу?`)) return
    
    setLoading(productId)
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)

    if (error) {
      alert(`Алдаа гарлаа: ${error.message}`)
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  // Save shop settings
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault()
    setSettingsError(null)
    setSettingsSuccess(false)
    setLoading('settings')

    const { error } = await supabase
      .from('shops')
      .update({
        name,
        description,
        phone,
        email: email || null,
        location_city: locationCity,
        location_area: locationArea || null,
        address: address || null,
        facebook_url: facebookUrl || null,
        instagram_url: instagramUrl || null,
        whatsapp_url: whatsappUrl || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', shop.id)

    if (error) {
      setSettingsError(error.message)
    } else {
      setSettingsSuccess(true)
      router.refresh()
    }
    setLoading(null)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* 1. Header & Status Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">{shop.name}</h1>
            {shop.is_verified && (
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">
                Баталгаажсан
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Дэлгүүрийн хаяг: <span className="font-semibold text-neutral-700">shandmarket.mn/shops/{shop.slug}</span>
          </p>
        </div>
        
        <div>
          {shop.status === 'pending' && (
            <div className="rounded-xl bg-amber-50 px-4 py-3 border border-amber-200 text-sm text-amber-800">
              <span className="font-semibold">⚠️ Хяналтын шатанд:</span> Таны дэлгүүрийг админ зөвшөөрсний дараа хэрэглэгчдэд харагдах болно.
            </div>
          )}
          {shop.status === 'rejected' && (
            <div className="rounded-xl bg-red-50 px-4 py-3 border border-red-200 text-sm text-red-800">
              <span className="font-semibold">❌ Татгалзсан:</span> Таны дэлгүүрийг батлаагүй байна. Та мэдээллээ шалгаж засна уу.
            </div>
          )}
          {shop.status === 'suspended' && (
            <div className="rounded-xl bg-red-50 px-4 py-3 border border-red-200 text-sm text-red-800">
              <span className="font-semibold">⛔ Түр зогсоосон:</span> Таны дэлгүүрийн үйл ажиллагааг түр зогсоосон байна.
            </div>
          )}
          {shop.status === 'approved' && (
            <div className="rounded-xl bg-green-50 px-4 py-3 border border-green-200 text-sm text-green-800">
              <span className="font-semibold">✅ Идэвхтэй:</span> Таны дэлгүүр амжилттай баталгаажсан байна.
            </div>
          )}
        </div>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Нийт бараа</p>
          <p className="mt-2 text-3xl font-bold text-neutral-900">{products.length}</p>
        </div>
        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Идэвхтэй бараа</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {products.filter((p) => p.status === 'active').length}
          </p>
        </div>
        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Үзсэн тоо (Mock)</p>
          <p className="mt-2 text-3xl font-bold text-neutral-900">0</p>
        </div>
        <div className="bg-white p-5 border border-neutral-100 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Холбоо барьсан (Mock)</p>
          <p className="mt-2 text-3xl font-bold text-neutral-900">0</p>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="border-b border-neutral-200 mb-6">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-4 text-sm font-semibold border-b-2 transition ${
              activeTab === 'products'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Бүтээгдэхүүнүүд ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-4 text-sm font-semibold border-b-2 transition ${
              activeTab === 'settings'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Дэлгүүрийн тохиргоо
          </button>
        </nav>
      </div>

      {/* 4. Tab Content */}
      {activeTab === 'products' ? (
        <div>
          {/* Add Product Button */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-neutral-900">Бараа бүтээгдэхүүний жагсаалт</h2>
            <Link
              href="/seller/products/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-neutral-800 transition"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Бараа нэмэх
            </Link>
          </div>

          {/* Products Table/Grid */}
          {products.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-neutral-200 rounded-3xl">
              <svg className="mx-auto h-12 w-12 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <h3 className="mt-4 text-sm font-semibold text-neutral-900">Бараа байхгүй байна</h3>
              <p className="mt-1 text-sm text-neutral-500">Эхний бараагаа байршуулж онлайн каталогио баяжуулна уу.</p>
              <div className="mt-6">
                <Link
                  href="/seller/products/new"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition"
                >
                  Анхны бараагаа нэмэх
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-semibold text-xs uppercase tracking-wider">
                      <th className="px-6 py-4">Бараа</th>
                      <th className="px-6 py-4">Ангилал</th>
                      <th className="px-6 py-4">Үнэ</th>
                      <th className="px-6 py-4">Төлөв</th>
                      <th className="px-6 py-4">Боломж</th>
                      <th className="px-6 py-4 text-right">Үйлдэл</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {products.map((p) => {
                      const category = categories.find((c) => c.id === p.category_id)
                      return (
                        <tr key={p.id} className="hover:bg-neutral-50/50 transition">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {p.main_image_url ? (
                                <img
                                  src={p.main_image_url}
                                  alt={p.name}
                                  className="h-10 w-10 rounded-lg object-cover bg-neutral-100 border border-neutral-200"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center text-xs font-bold text-neutral-400">
                                  Зураггүй
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-neutral-900 text-sm">{p.name}</p>
                                <p className="text-xs text-neutral-400">
                                  Нэмсэн: {new Date(p.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-neutral-600">{category?.name || 'Ангилалгүй'}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-neutral-900">
                            {p.price ? `${Number(p.price).toLocaleString()} ${p.currency}` : 'Холбоо барих'}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {p.status === 'active' && (
                              <span className="inline-flex rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-700 border border-green-200">Идэвхтэй</span>
                            )}
                            {p.status === 'inactive' && (
                              <span className="inline-flex rounded-full bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-600 border border-neutral-200">Идэвхгүй</span>
                            )}
                            {p.status === 'draft' && (
                              <span className="inline-flex rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 border border-amber-200">Ноорог</span>
                            )}
                            {p.status === 'pending' && (
                              <span className="inline-flex rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 border border-blue-200">Хянагдаж буй</span>
                            )}
                            {p.status === 'rejected' && (
                              <span className="inline-flex rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 border border-red-200">Татгалзсан</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-neutral-600">
                            {p.availability === 'in_stock' && 'Бэлэн байгаа'}
                            {p.availability === 'out_of_stock' && 'Дууссан'}
                            {p.availability === 'contact_seller' && 'Холбоо барих'}
                          </td>
                          <td className="px-6 py-4 text-sm text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                onClick={() => handleToggleStatus(p.id, p.status)}
                                disabled={loading === p.id}
                                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                                  p.status === 'active'
                                    ? 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border-neutral-200'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
                                }`}
                              >
                                {p.status === 'active' ? 'Идэвхгүй болгох' : 'Идэвхжүүлэх'}
                              </button>
                              <Link
                                href={`/seller/products/${p.id}/edit`}
                                className="text-xs font-semibold text-neutral-700 hover:text-black hover:underline"
                              >
                                Засах
                              </Link>
                              <button
                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                disabled={loading === p.id}
                                className="text-xs font-semibold text-red-600 hover:text-red-800 hover:underline disabled:opacity-50"
                              >
                                Устгах
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Settings Tab */
        <div className="bg-white p-6 border border-neutral-100 rounded-2xl shadow-sm max-w-2xl">
          <h2 className="text-lg font-bold text-neutral-900 mb-6">Дэлгүүрийн ерөнхий тохиргоо</h2>

          {settingsSuccess && (
            <div className="mb-6 rounded-xl bg-green-50 p-4 border border-green-100 text-sm text-green-700">
              Дэлгүүрийн мэдээлэл амжилттай хадгалагдлаа!
            </div>
          )}
          {settingsError && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 border border-red-100 text-sm text-red-700">
              Хадгалахад алдаа гарлаа: {settingsError}
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="shopName" className="text-sm font-semibold text-neutral-700">
                Дэлгүүрийн нэр <span className="text-red-500">*</span>
              </label>
              <input
                id="shopName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="shopDesc" className="text-sm font-semibold text-neutral-700">
                Дэлгүүрийн тайлбар
              </label>
              <textarea
                id="shopDesc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="shopPhone" className="text-sm font-semibold text-neutral-700">
                  Холбоо барих утас <span className="text-red-500">*</span>
                </label>
                <input
                  id="shopPhone"
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="shopEmail" className="text-sm font-semibold text-neutral-700">
                  И-мэйл хаяг
                </label>
                <input
                  id="shopEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="shopCity" className="text-sm font-semibold text-neutral-700">
                  Хот / Аймаг <span className="text-red-500">*</span>
                </label>
                <select
                  id="shopCity"
                  value={locationCity}
                  onChange={(e) => setLocationCity(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none bg-white"
                >
                  <option value="Сайншанд">Сайншанд</option>
                  <option value="Замын-Үүд">Замын-Үүд</option>
                  <option value="Улаанбаатар">Улаанбаатар</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="shopArea" className="text-sm font-semibold text-neutral-700">
                  Баг / Сум / Хороо
                </label>
                <input
                  id="shopArea"
                  type="text"
                  value={locationArea}
                  onChange={(e) => setLocationArea(e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="shopAddress" className="text-sm font-semibold text-neutral-700">
                Дэлгэрэнгүй хаяг
              </label>
              <input
                id="shopAddress"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div className="border-t border-neutral-100 pt-4 mt-2">
              <h3 className="text-sm font-bold text-neutral-900 mb-3">Холбоосууд</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="shopFb" className="text-xs font-semibold text-neutral-500">Facebook URL</label>
                  <input
                    id="shopFb"
                    type="url"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="shopIg" className="text-xs font-semibold text-neutral-500">Instagram URL</label>
                  <input
                    id="shopIg"
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading === 'settings'}
              className="mt-6 rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition disabled:opacity-50"
            >
              {loading === 'settings' ? 'Хадгалж байна...' : 'Мэдээлэл хадгалах'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
