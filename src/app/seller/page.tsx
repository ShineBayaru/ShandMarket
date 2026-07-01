import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { OnboardingForm } from '@/components/seller/onboarding-form'
import { DashboardView } from '@/components/seller/dashboard-view'

export default async function SellerPage() {
  const supabase = await createClient()

  // Хэрэглэгчийн мэдээллийг авах
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Хэрэглэгчийн role шалгах - зөвхөн seller болон admin хандах боломжтой
  const role = user.app_metadata?.role || user.user_metadata?.role
  if (role !== 'seller' && role !== 'admin') {
    redirect('/')
  }

  // Хэрэглэгчийн дэлгүүрийг хайх
  const { data: shop } = await supabase
    .from('shops')
    .select('*')
    .eq('owner_id', user.id)
    .maybeSingle()

  // Ангиллуудыг авах (onboarding болон dashboard-д хэрэгтэй)
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  // Хэрэв дэлгүүр үүсгээгүй бол onboarding хуудсыг харуулна
  if (!shop) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="text-center sm:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl bg-gradient-to-r from-neutral-900 to-neutral-600 bg-clip-text text-transparent">
            Бизнес дэлгүүр үүсгэх
          </h1>
          <p className="mt-3 text-lg text-neutral-500">
            ШандМаркет-д өөрийн бүтээгдэхүүний онлайн каталогийг үүсгэж, борлуулалтаа нэмэгдүүлнэ үү.
          </p>
        </div>
        <div className="mt-10 bg-white p-8 border border-neutral-100 rounded-3xl shadow-xl shadow-neutral-100/50">
          <OnboardingForm categories={categories || []} ownerId={user.id} />
        </div>
      </div>
    )
  }

  // Хэрэв дэлгүүр байгаа бол тухайн дэлгүүрийн бараануудыг авах
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('shop_id', shop.id)
    .order('created_at', { ascending: false })

  return (
    <div className="bg-neutral-50 min-h-screen">
      <DashboardView 
        shop={shop} 
        products={products || []} 
        categories={categories || []} 
      />
    </div>
  )
}
