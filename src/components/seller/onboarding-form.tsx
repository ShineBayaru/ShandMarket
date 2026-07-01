'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Category {
  id: string
  name: string
  slug: string
}

interface OnboardingFormProps {
  categories: Category[]
  ownerId: string
}

export function OnboardingForm({ categories, ownerId }: OnboardingFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '')
  const [locationCity, setLocationCity] = useState('Сайншанд')
  const [locationArea, setLocationArea] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  // Collapsible social links
  const [showSocials, setShowSocials] = useState(false)
  const [facebookUrl, setFacebookUrl] = useState('')
  const [instagramUrl, setInstagramUrl] = useState('')
  const [whatsappUrl, setWhatsappUrl] = useState('')

  function slugify(text: string) {
    return text
      .toString()
      .toLowerCase()
      .replace(/\s+/g, '-') // Сул зайг зураасаар солих
      .replace(/[^\w\u0400-\u04FF-]+/g, '') // Англи болон Кириллээс бусад тэмдэгтүүдийг устгах
      .replace(/--+/g, '-') // Давхардсан зураасыг арилгах
      .replace(/^-+/, '') // Эхний зураасыг арилгах
      .replace(/-+$/, '') // Төгсгөлийн зураасыг арилгах
      + '-' + Math.random().toString(36).substring(2, 6) // Slug давхцахаас сэргийлж random string нэмэх
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const slug = slugify(name)
    const supabase = createClient()

    const { error: insertError } = await supabase.from('shops').insert({
      owner_id: ownerId,
      name,
      slug,
      description,
      category_id: categoryId || null,
      location_city: locationCity,
      location_area: locationArea || null,
      address: address || null,
      phone,
      email: email || null,
      facebook_url: facebookUrl || null,
      instagram_url: instagramUrl || null,
      whatsapp_url: whatsappUrl || null,
      status: 'pending', // Анх үүсэхдээ хянуулна
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    // АЮУЛГҮЙ БАЙДАЛ: supabase.auth.updateUser() ашиглан role шинэчлэхгүй!
    // user_metadata-г клиент талаас өөрчлөх боломжтой тул аюулгүй байдалд
    // эрсдэлтэй. Role-г зөвхөн server-side (app_metadata) эсвэл
    // profiles хүснэгтээр удирдана.

    // Profiles хүснэгтэд утасны дугаар шинэчилнэ (role нь RLS-р хамгаалагдсан)
    await supabase
      .from('profiles')
      .update({ phone: phone })
      .eq('id', ownerId)

    setLoading(false)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <div className="rounded-2xl bg-red-50 p-4 border border-red-100 text-sm text-red-600">
          Алдаа гарлаа: {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="name" className="text-sm font-semibold text-neutral-800">
            Дэлгүүрийн нэр <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Жишээ нь: Шанд Гар Урлал"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="description" className="text-sm font-semibold text-neutral-800">
            Бизнесийн тайлбар
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Танай дэлгүүр ямар бараа, үйлчилгээ борлуулдаг вэ?"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none resize-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-sm font-semibold text-neutral-800">
            Үйл ажиллагааны чиглэл
          </label>
          <select
            id="category"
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
          <label htmlFor="phone" className="text-sm font-semibold text-neutral-800">
            Холбоо барих утас <span className="text-red-500">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Жишээ нь: 99112233"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="city" className="text-sm font-semibold text-neutral-800">
            Хот / Аймаг <span className="text-red-500">*</span>
          </label>
          <select
            id="city"
            value={locationCity}
            onChange={(e) => setLocationCity(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none bg-white"
          >
            <option value="Сайншанд">Сайншанд</option>
            <option value="Замын-Үүд">Замын-Үүд</option>
            <option value="Хатанбулаг">Хатанбулаг</option>
            <option value="Хөвсгөл">Хөвсгөл</option>
            <option value="Өргөн">Өргөн</option>
            <option value="Улаанбадрах">Улаанбадрах</option>
            <option value="Эрдэнэ">Эрдэнэ</option>
            <option value="Айраг">Айраг</option>
            <option value="Дэлгэрэх">Дэлгэрэх</option>
            <option value="Алтанширээ">Алтанширээ</option>
            <option value="Иххэт">Иххэт</option>
            <option value="Даланжаргалан">Даланжаргалан</option>
            <option value="Сайхандулаан">Сайхандулаан</option>
            <option value="Улаанбаатар">Улаанбаатар</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="area" className="text-sm font-semibold text-neutral-800">
            Баг / Сум / Хороо
          </label>
          <input
            id="area"
            type="text"
            value={locationArea}
            onChange={(e) => setLocationArea(e.target.value)}
            placeholder="Жишээ нь: 3-р баг, Ганга"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="address" className="text-sm font-semibold text-neutral-800">
            Дэлгэрэнгүй хаяг
          </label>
          <input
            id="address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Жишээ нь: Хүүхдийн паркийн баруун талд, 4-р байр"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="email" className="text-sm font-semibold text-neutral-800">
            Бизнесийн И-мэйл хаяг
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Жишээ нь: shop@example.com"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-none"
          />
        </div>
      </div>

      <div className="border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={() => setShowSocials(!showSocials)}
          className="flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 transition"
        >
          <span>{showSocials ? '▼' : '▶'} Нийгмийн сүлжээний холбоосууд (Нэмэлт)</span>
        </button>

        {showSocials && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 transition-all duration-300">
            <div className="flex flex-col gap-1">
              <label htmlFor="facebook" className="text-xs font-semibold text-neutral-600">Facebook URL</label>
              <input
                id="facebook"
                type="url"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/..."
                className="rounded-lg border border-neutral-200 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="instagram" className="text-xs font-semibold text-neutral-600">Instagram URL</label>
              <input
                id="instagram"
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="rounded-lg border border-neutral-200 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="whatsapp" className="text-xs font-semibold text-neutral-600">WhatsApp холбоос</label>
              <input
                id="whatsapp"
                type="url"
                value={whatsappUrl}
                onChange={(e) => setWhatsappUrl(e.target.value)}
                placeholder="https://wa.me/..."
                className="rounded-lg border border-neutral-200 px-3 py-2 text-xs focus:border-neutral-900 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-4 rounded-xl bg-neutral-900 py-3.5 px-6 text-sm font-semibold text-white shadow-lg shadow-neutral-900/20 hover:bg-neutral-800 hover:shadow-neutral-900/30 transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Үүсгэж байна...
          </>
        ) : (
          'Бизнес дэлгүүр үүсгэх'
        )}
      </button>
    </form>
  )
}
