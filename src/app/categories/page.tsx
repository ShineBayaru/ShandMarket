import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function CategoriesPage() {
  const supabase = await createClient()

  // Идэвхтэй ангиллуудыг авах
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center max-w-xl mx-auto mb-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
          Бүх ангиллууд
        </h1>
        <p className="mt-3 text-lg text-neutral-500">
          Өөрт хэрэгцээтэй бараа, үйлчилгээгээ ангиллаар нь хялбархан шүүж хараарай.
        </p>
      </div>

      {!categories || categories.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-neutral-500">Одоогоор ангилал үүсээгүй байна.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className="group p-8 bg-white border border-neutral-100 rounded-3xl text-center shadow-sm hover:shadow-md hover:border-neutral-200 transition duration-300 flex flex-col items-center justify-center"
            >
              <span className="text-4xl group-hover:scale-110 transition duration-300">{c.icon || '📦'}</span>
              <h2 className="mt-4 text-base font-bold text-neutral-900 group-hover:text-neutral-700 transition">
                {c.name}
              </h2>
              {c.description && (
                <p className="mt-2 text-xs text-neutral-400 line-clamp-2">
                  {c.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
