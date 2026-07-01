import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Давталтаар күүки тус бүрийг request болон response-д оноож өгнө
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Session-ийг сэргээх болон хэрэглэгчийн мэдээлэл авах
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()

  // Хэрэглэгчийн role-г аюулгүй аргаар авах
  // app_metadata нь зөвхөн server-side (service_role key) өөрчлөх боломжтой
  // user_metadata нь клиент талаас өөрчлөх боломжтой тул шилжилтийн хугацаанд л fallback болгон ашиглана
  const getUserRole = (): string | null => {
    if (!user) return null
    return user.app_metadata?.role || user.user_metadata?.role || null
  }

  // 1. Seller хуудсыг хамгаалах (/seller/*)
  if (url.pathname.startsWith('/seller')) {
    if (!user) {
      url.pathname = '/login'
      url.searchParams.set('next', request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }

    const role = getUserRole()
    if (role !== 'seller' && role !== 'admin') {
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  // 2. Admin хуудсыг хамгаалах (/admin/*)
  if (url.pathname.startsWith('/admin')) {
    if (!user) {
      url.pathname = '/login'
      url.searchParams.set('next', request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }

    const role = getUserRole()
    if (role !== 'admin') {
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
