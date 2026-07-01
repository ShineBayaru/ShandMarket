// ========================================
// SHANDMARKET — Тогтмол утгууд (Constants)
// ========================================

// Хэрэглэгчийн role-ийн утгууд
export const ROLES = {
  BUYER: 'buyer',
  SELLER: 'seller',
  ADMIN: 'admin',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

// Дэлгүүрийн статус утгууд
export const SHOP_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
} as const

export type ShopStatus = (typeof SHOP_STATUS)[keyof typeof SHOP_STATUS]

// Барааны статус утгууд
export const PRODUCT_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  REJECTED: 'rejected',
} as const

export type ProductStatus = (typeof PRODUCT_STATUS)[keyof typeof PRODUCT_STATUS]

// Барааны бэлэн байдал
export const PRODUCT_AVAILABILITY = {
  IN_STOCK: 'in_stock',
  OUT_OF_STOCK: 'out_of_stock',
  CONTACT_SELLER: 'contact_seller',
} as const

export type ProductAvailability = (typeof PRODUCT_AVAILABILITY)[keyof typeof PRODUCT_AVAILABILITY]

// Аналитик event-ийн төрлүүд
export const EVENT_TYPES = {
  PRODUCT_VIEW: 'product_view',
  SHOP_VIEW: 'shop_view',
  CONTACT_CLICK: 'contact_click',
  SEARCH: 'search',
} as const

export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES]

// Хотууд (Location)
export const CITIES = [
  'Сайншанд',
  'Замын-Үүд',
  'Хатанбулаг',
  'Хөвсгөл',
  'Өргөн',
  'Улаанбадрах',
  'Эрдэнэ',
  'Айраг',
  'Дэлгэрэх',
  'Алтанширээ',
  'Иххэт',
  'Даланжаргалан',
  'Сайхандулаан',
  'Улаанбаатар',
] as const

// Валют
export const DEFAULT_CURRENCY = 'MNT'
