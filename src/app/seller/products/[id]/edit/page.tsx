import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { ProductForm } from '@/components/seller/product-form'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Хэрэглэгч нэвтэрсэн эсэхийг шалгах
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

  if (!shop) {
    redirect('/seller')
  }

  // Засах гэж буй барааны мэдээллийг авах
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('shop_id', shop.id) // Хэрэглэгч зөвхөн өөрийн дэлгүүрийн барааг засах боломжтой (Аюулгүй байдал)
    .maybeSingle()

  if (!product) {
    notFound()
  }

  // Идэвхтэй ангиллуудыг авах
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Бүтээгдэхүүн засах</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Бүтээгдэхүүний өөрчлөх мэдээллүүдийг шинэчлэн бичээд хадгална уу.
        </p>
      </div>

      <div className="bg-white p-6 border border-neutral-100 shadow-sm rounded-2xl">
        <ProductForm 
          shopId={shop.id} 
          categories={categories || []} 
          product={product} 
        />
      </div>
    </div>
  )
}
