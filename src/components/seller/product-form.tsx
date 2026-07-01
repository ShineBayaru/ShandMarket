'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ImageUploader } from '@/components/seller/image-uploader'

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
  description: string | null
  slug: string
}

interface ProductFormProps {
  shopId: string
  categories: Category[]
  product?: Product // Хэрэв засаж байгаа бол дамжуулна
}

export function ProductForm({ shopId, categories, product }: ProductFormProps) {
  const router = useRouter()
  const isEdit = !!product
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState(product?.name || '')
  const [price, setPrice] = useState(product?.price !== null && product?.price !== undefined ? product.price.toString() : '')
  const [currency, setCurrency] = useState(product?.currency || 'MNT')
  const [availability, setAvailability] = useState(product?.availability || 'in_stock')
  const [categoryId, setCategoryId] = useState(product?.category_id || '')
  const [description, setDescription] = useState(product?.description || '')
  const [mainImageUrl, setMainImageUrl] = useState(product?.main_image_url || '')
  const [status, setStatus] = useState(product?.status || 'active')

  function slugify(text: string) {
    return text
      .toString()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\u0400-\u04FF-]+/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '')
      + '-' + Math.random().toString(36).substring(2, 6)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const parsedPrice = price === '' ? null : parseFloat(price)
    
    if (isEdit && product) {
      // 1. UPDATE EXISTING PRODUCT
      const { error: updateError } = await supabase
        .from('products')
        .update({
          name,
          description: description || null,
          price: parsedPrice,
          currency,
          category_id: categoryId || null,
          main_image_url: mainImageUrl || null,
          status,
          availability,
          updated_at: new Date().toISOString()
        })
        .eq('id', product.id)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    } else {
      // 2. CREATE NEW PRODUCT
      const slug = slugify(name)
      const { error: insertError } = await supabase.from('products').insert({
        shop_id: shopId,
        name,
        slug,
        description: description || null,
        price: parsedPrice,
        currency,
        category_id: categoryId || null,
        main_image_url: mainImageUrl || null,
        status,
        availability,
      })

      if (insertError) {
        setError(insertError.message)
        setLoading(false)
        return
      }
    }

    setLoading(false)
    router.push('/seller')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <div className="rounded-xl bg-red-50 p-4 border border-red-100 text-sm text-red-600">
          Алдаа гарлаа: {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="prodName" className="text-sm font-semibold text-neutral-800">
            Бүтээгдэхүүний нэр <span className="text-red-500">*</span>
          </label>
          <input
            id="prodName"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Жишээ нь: Ноосон цамц"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="prodDesc" className="text-sm font-semibold text-neutral-800">
            Барааны тайлбар / Онцлог
          </label>
          <textarea
            id="prodDesc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Хэмжээ, материал, өнгөний сонголт зэрэг мэдээллүүдийг бичнэ үү"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none resize-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prodCategory" className="text-sm font-semibold text-neutral-800">
            Ангилал
          </label>
          <select
            id="prodCategory"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none bg-white"
          >
            <option value="">Сонгох...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prodAvailability" className="text-sm font-semibold text-neutral-800">
            Бэлэн байгаа эсэх
          </label>
          <select
            id="prodAvailability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none bg-white"
          >
            <option value="in_stock">Бэлэн байгаа (In Stock)</option>
            <option value="out_of_stock">Дууссан (Out of Stock)</option>
            <option value="contact_seller">Үнэ тохирох / Холбоо барих</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prodPrice" className="text-sm font-semibold text-neutral-800">
            Нэгж үнэ (Үлдээвэл: Холбоо барих)
          </label>
          <input
            id="prodPrice"
            type="number"
            min="0"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Жишээ нь: 55000"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prodCurrency" className="text-sm font-semibold text-neutral-800">
            Валют
          </label>
          <select
            id="prodCurrency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none bg-white"
          >
            <option value="MNT">₮ (MNT)</option>
            <option value="USD">$ (USD)</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <ImageUploader
            currentImageUrl={mainImageUrl}
            onUploadSuccess={(url) => setMainImageUrl(url)}
            onRemoveImage={() => setMainImageUrl('')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="prodStatus" className="text-sm font-semibold text-neutral-800">
            Нийтлэх төлөв
          </label>
          <select
            id="prodStatus"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none bg-white"
          >
            <option value="active">Идэвхтэй (Нийтэд ил харагдана)</option>
            <option value="draft">Ноорог (Зөвхөн танд харагдана)</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-6 border-t border-neutral-100 pt-6">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-neutral-900 py-3.5 px-8 text-sm font-semibold text-white shadow-lg shadow-neutral-900/10 hover:bg-neutral-800 transition disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? 'Хадгалж байна...' : isEdit ? 'Бараа шинэчлэх' : 'Бараа нэмэх'}
        </button>
        <Link
          href="/seller"
          className="rounded-xl border border-neutral-200 py-3.5 px-6 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition"
        >
          Цуцлах
        </Link>
      </div>
    </form>
  )
}
