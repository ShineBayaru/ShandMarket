// ========================================
// SHANDMARKET — Гол моделийн TypeScript тодорхойлолтууд
// ========================================

// Хэрэглэгчийн профайл
export interface Profile {
  id: string
  email: string
  role: 'buyer' | 'seller' | 'admin'
  full_name: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

// Ангилал
export interface Category {
  id: string
  parent_id: string | null
  name: string
  slug: string
  description: string | null
  icon: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

// Дэлгүүр
export interface Shop {
  id: string
  owner_id: string
  name: string
  slug: string
  description: string | null
  logo_url: string | null
  cover_image_url: string | null
  category_id: string | null
  location_city: string
  location_area: string | null
  address: string | null
  phone: string | null
  email: string | null
  instagram_url: string | null
  facebook_url: string | null
  line_url: string | null
  whatsapp_url: string | null
  website_url: string | null
  working_hours: string | null
  is_verified: boolean
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  created_at: string
  updated_at: string
}

// Бараа бүтээгдэхүүн
export interface Product {
  id: string
  shop_id: string
  category_id: string | null
  name: string
  slug: string
  description: string | null
  price: number | null
  currency: string
  main_image_url: string | null
  status: 'draft' | 'pending' | 'active' | 'inactive' | 'rejected'
  availability: 'in_stock' | 'out_of_stock' | 'contact_seller'
  created_at: string
  updated_at: string
}

// Барааны нэмэлт зураг
export interface ProductImage {
  id: string
  product_id: string
  image_url: string
  thumbnail_url: string | null
  sort_order: number
  created_at: string
}

// Аналитик event
export interface AnalyticsEvent {
  id: string
  event_type: 'product_view' | 'shop_view' | 'contact_click' | 'search'
  shop_id: string | null
  product_id: string | null
  user_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

// ========================================
// Нэмэлт / Холимог (Joined) төрлүүд
// ========================================

// Барааны жагсаалтад дэлгүүрийн мэдээлэлтэй хамт
export interface ProductWithShop extends Product {
  shops: Pick<Shop, 'name' | 'slug' | 'location_city'> | null
}

// Барааны жагсаалтад ангилалтай хамт
export interface ProductWithCategory extends Product {
  categories: Pick<Category, 'name' | 'slug'> | null
}

// Бүрэн мэдээлэлтэй бараа (дэлгүүр + ангилал)
export interface ProductFull extends Product {
  shops: Pick<Shop, 'name' | 'slug' | 'location_city' | 'phone'> | null
  categories: Pick<Category, 'name' | 'slug'> | null
  product_images: ProductImage[]
}
