import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProductForm } from '@/components/seller/product-form'

export default async function NewProductPage() {
  const supabase = await createClient()

  // Хэрэглэгчийн мэдээлэл авах
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Дэлгүүрийг авах
  const { data: shop } = await supabase
    .from('shops')
    .select('id')
    .eq('owner_id', user.id)
    .maybeSingle()

  // Хэрэв дэлгүүр байхгүй бол урьдаар дэлгүүр үүсгэхийг шаардаж буцаана
  if (!shop) {
    redirect('/seller')
  }

  // Идэвхтэй ангиллуудыг авах
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Шинэ бараа нэмэх</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Онлайн каталогидоо шинээр бараа бүтээгдэхүүн байршуулах мэдээллүүдийг оруулна уу.
        </p>
      </div>

      <div className="bg-white p-6 border border-neutral-100 shadow-sm rounded-2xl">
        <ProductForm shopId={shop.id} categories={categories || []} />
      </div>
    </div>
  )
}
