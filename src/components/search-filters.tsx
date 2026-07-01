'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

interface Category {
  id: string
  name: string
  slug: string
}

interface SearchFiltersProps {
  categories: Category[]
  cities: string[]
}

export function SearchFilters({ categories, cities }: SearchFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [q, setQ] = useState(searchParams.get('q') || '')
  const [city, setCity] = useState(searchParams.get('city') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()

    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (city) params.set('city', city)
    if (category) params.set('category', category)

    router.push(`/search?${params.toString()}`)
  }

  function handleReset() {
    setQ('')
    setCity('')
    setCategory('')
    router.push('/search')
  }

  return (
    <form onSubmit={handleSearch} className="bg-white p-6 border border-neutral-100 rounded-3xl shadow-sm flex flex-col gap-5">
      <h2 className="text-base font-bold text-neutral-900 border-b border-neutral-100 pb-3">Хайлтын шүүлтүүр</h2>

      {/* Keyword Search */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="searchQ" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
          Түлхүүр үг
        </label>
        <div className="relative flex items-center">
          <input
            id="searchQ"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Хайх бараа..."
            className="w-full rounded-xl border border-neutral-200 pl-3 pr-8 py-2 text-sm focus:border-neutral-900 focus:outline-none"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              className="absolute right-2.5 text-neutral-400 hover:text-neutral-700 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="filterCategory" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
          Ангилал
        </label>
        <select
          id="filterCategory"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none bg-white cursor-pointer"
        >
          <option value="">Бүх ангилал</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* City/Location Filter */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="filterCity" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
          Байршил (Хот/Аймаг)
        </label>
        <select
          id="filterCity"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none bg-white cursor-pointer"
        >
          <option value="">Бүх байршил</option>
          {cities.map((ct) => (
            <option key={ct} value={ct}>
              {ct}
            </option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 pt-2 border-t border-neutral-100">
        <button
          type="submit"
          className="w-full rounded-xl bg-neutral-900 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition shadow-sm"
        >
          Шүүж харах
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="w-full rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 transition"
        >
          Арилгах
        </button>
      </div>
    </form>
  )
}
