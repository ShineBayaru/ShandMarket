import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function ShopsPage() {
  const supabase = await createClient()

  // Баталгаажсан (approved) дэлгүүрүүдийн жагсаалтыг авах
  const { data: shops } = await supabase
    .from('shops')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center max-w-xl mx-auto mb-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
          Бизнес дэлгүүрүүд
        </h1>
        <p className="mt-3 text-lg text-neutral-500">
          Орон нутгийн гар урлаачид, нарийн боовны газрууд, дэлгүүрүүд болон үйлчилгээ эрхлэгчидтэй шууд танилцаарай.
        </p>
      </div>

      {!shops || shops.length === 0 ? (
        <div className="text-center py-20 bg-white border border-dashed border-neutral-200 rounded-3xl">
          <svg className="mx-auto h-12 w-12 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="mt-4 text-sm font-semibold text-neutral-900">Бизнес олдсонгүй</h3>
          <p className="mt-1 text-sm text-neutral-500">Одоогоор бүртгэлтэй баталгаажсан дэлгүүр байхгүй байна.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {shops.map((s) => (
            <Link
              key={s.id}
              href={`/shops/${s.slug}`}
              className="group p-6 bg-white border border-neutral-100 rounded-2xl hover:bg-neutral-900 text-left transition duration-300 flex flex-col h-full hover:shadow-lg hover:shadow-neutral-900/5 hover:border-neutral-900"
            >
              <div className="flex items-center gap-3">
                {s.logo_url ? (
                  <img
                    src={s.logo_url}
                    alt={s.name}
                    className="h-12 w-12 rounded-xl object-cover border border-neutral-100 group-hover:border-neutral-800"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-xl bg-neutral-100 border border-neutral-100 group-hover:border-neutral-800 flex items-center justify-center text-xl font-bold text-neutral-400 shadow-sm shrink-0">
                    🏢
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-neutral-900 group-hover:text-white transition text-base leading-tight">
                      {s.name}
                    </h3>
                    {s.is_verified && (
                      <span className="text-blue-500 shrink-0" title="Verified">✓</span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 group-hover:text-neutral-400 transition mt-0.5">
                    {s.location_city} • {s.location_area || 'Төв хэсэг'}
                  </p>
                </div>
              </div>
              
              {s.description && (
                <p className="mt-4 text-sm text-neutral-500 group-hover:text-neutral-300 transition line-clamp-3 leading-relaxed">
                  {s.description}
                </p>
              )}
              
              <div className="mt-auto pt-6 flex items-center justify-between border-t border-neutral-50/50 group-hover:border-neutral-800 transition">
                <span className="text-xs font-semibold text-neutral-900 group-hover:text-white transition group-hover:underline flex items-center gap-1">
                  Дэлгүүрт зочлох
                </span>
                <span className="text-xs text-neutral-400 group-hover:text-neutral-500">
                  Утас: {s.phone}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
