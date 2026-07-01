import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminView } from '@/components/admin/admin-view'

export default async function AdminPage() {
  const supabase = await createClient()

  // Хэрэглэгч нэвтэрсэн эсэх болон админ эрхийг давхар баталгаажуулах
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // app_metadata-г эхлээд шалгах (зөвхөн server-side-д тохируулагддаг, аюулгүй)
  // user_metadata нь шилжилтийн хугацаанд fallback болно
  const role = user.app_metadata?.role || user.user_metadata?.role
  if (role !== 'admin') {
    redirect('/')
  }

  // 1. Дэлгүүрүүдийн мэдээлэл авах
  const { data: shops } = await supabase
    .from('shops')
    .select('*')
    .order('created_at', { ascending: false })

  // 2. Ангиллуудыг авах
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })

  // 3. Бараа бүтээгдэхүүний жагсаалт авах
  const { data: products } = await supabase
    .from('products')
    .select('*, shops(name)')
    .order('created_at', { ascending: false })

  return (
    <div className="bg-neutral-50 min-h-screen">
      <AdminView
        initialShops={shops || []}
        initialCategories={categories || []}
        initialProducts={products || []}
      />
    </div>
  )
}
