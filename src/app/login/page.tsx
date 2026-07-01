'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // app_metadata нь server-side-д тохируулагддаг тул аюулгүй
    // user_metadata нь шилжилтийн хугацаанд fallback болгон ашиглагдана
    const role = data.user?.app_metadata?.role || data.user?.user_metadata?.role
    if (role === 'admin') {
      router.push('/admin')
    } else if (role === 'seller') {
      router.push('/seller')
    } else {
      router.push('/')
    }
    router.refresh()
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="text-2xl font-bold text-neutral-900">Нэвтрэх</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Өөрийн акаунтандаа нэвтэрнэ үү.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium text-neutral-700">
            И-мэйл
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="password"
            className="text-sm font-medium text-neutral-700"
          >
            Нууц үг
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-50"
        >
          {loading ? 'Нэвтэрч байна...' : 'Нэвтрэх'}
        </button>
      </form>

      <p className="mt-6 text-sm text-neutral-500">
        Акаунтгүй юу?{' '}
        <Link href="/register" className="font-medium text-neutral-900 underline">
          Бүртгүүлэх
        </Link>
      </p>
    </div>
  )
}
