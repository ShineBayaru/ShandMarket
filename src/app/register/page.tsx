'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function RegisterPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('seller')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [confirmationNeeded, setConfirmationNeeded] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // Аюулгүй байдал: Зөвхөн buyer/seller role-г зөвшөөрнө, admin-г хориглоно
    const safeRole = role === 'seller' ? 'seller' : 'buyer'

    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          full_name: fullName,
          role: safeRole
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // If email confirmation is required, the user won't have a session yet.
    if (!data.session) {
      setConfirmationNeeded(true)
      setLoading(false)
      return
    }

    if (role === 'buyer') {
      router.push('/')
    } else {
      router.push('/seller')
    }
    router.refresh()
  }

  if (confirmationNeeded) {
    return (
      <div className="mx-auto flex max-w-md flex-col px-4 py-16">
        <h1 className="text-2xl font-bold text-neutral-900">Бүртгэл баталгаажуулсан</h1>
        <p className="mt-4 text-sm text-neutral-500">
          Таны и-мэйл хаяг руу баталгаажуулах холбоос илгээгдлээ. И-мэйлээ шалгаад
          холбоос дээр дарж бүртгэлээ баталгаажуулна уу.
        </p>
        <Link
          href="/login"
          className="mt-6 rounded-lg bg-neutral-900 px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          Нэвтрэх хуудас руу буцах
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="text-2xl font-bold text-neutral-900">Бүртгүүлэх</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Өөрийн бизнесийн каталог үүсгэхийн тулд бүртгүүлнэ үү.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="fullName"
            className="text-sm font-medium text-neutral-700"
          >
            Бүх нэр
          </label>
          <input
            id="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Таны нэр"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="role"
            className="text-sm font-medium text-neutral-700"
          >
            Бүртгүүлэх төрөл
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none bg-white"
          >
            <option value="seller">Худалдагч (Бизнес эрхлэгч)</option>
            <option value="buyer">Худалдан авагч (Хэрэглэгч)</option>
          </select>
        </div>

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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Хамгийн багадаа 6 тэмдэгт"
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
          {loading ? 'Бүртгүүлж байна...' : 'Бүртгүүлэх'}
        </button>
      </form>

      <p className="mt-6 text-sm text-neutral-500">
        Акаунттай юу?{' '}
        <Link href="/login" className="font-medium text-neutral-900 underline">
          Нэвтрэх
        </Link>
      </p>
    </div>
  )
}
