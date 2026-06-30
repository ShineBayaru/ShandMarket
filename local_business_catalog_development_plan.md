# Local Business Catalog / Multi‑Vendor Marketplace — Хөгжүүлэлтийн План

**Төслийн санаа:** Орон нутгийн жижиг, дунд бизнесүүд бүтээгдэхүүнээ зураг, үнэ, тайлбартайгаар online байршуулж, хэрэглэгчид category/location-р хайж олоод шууд seller-тэй холбогдох platform.

**Эхний зорилго:** Full ecommerce биш. Эхлээд **local product catalog + seller profile + contact button** бүхий MVP хийх.

---

## 1. Product Vision

### 1.1 Нэг өгүүлбэрээр

> Жижиг бизнесүүд website хийлгэхгүйгээр өөрийн online product catalog-той болж, хэрэглэгчид орон нутгийн бүтээгдэхүүн, үйлчилгээ, дэлгүүрүүдийг нэг дороос хайж олох platform.

### 1.2 Гол хэрэглэгчид

#### Seller буюу бизнес тал

- Жижиг дэлгүүр
- Handmade product seller
- Bakery / food business
- Local grocery
- Beauty / salon product seller
- Gift shop
- Local service provider

#### Buyer буюу хэрэглэгч тал

- Ойрхон байгаа жижиг бизнесүүдийн бараа хайж байгаа хүмүүс
- Facebook/Instagram дээрх замбараагүй постуудаас залхсан хэрэглэгчид
- Local product, handmade, food, gift хайж байгаа хүмүүс

---

## 2. MVP Scope

### 2.1 MVP-д заавал байх feature

#### Public user feature

- Homepage
- Category list
- Product list
- Product detail page
- Shop profile page
- Search
- Location filter
- Category filter
- Contact seller button
- Responsive mobile layout

#### Seller feature

- Seller registration/login
- Business profile үүсгэх
- Product нэмэх
- Product edit/delete
- Image upload
- Price оруулах
- Product status: active/inactive
- Contact info update хийх

#### Admin feature

- Seller approval
- Product approval
- Category management
- Product moderation
- Featured shop/product сонгох
- Spam/fake item устгах

---

## 3. MVP-д эхэндээ хийхгүй зүйлс

Эдгээрийг эхний хувилбарт хийхгүй. Учир нь complexity, legal, support, cost нэмэгдэнэ.

- Online payment
- Cart / checkout
- Delivery tracking
- Refund/dispute system
- Complex inventory management
- Coupon/loyalty system
- In-app chat
- AI recommendation
- Multi-language advanced support
- Mobile app

---

## 4. Recommended Tech Stack

### 4.1 Frontend

- **Next.js**
- **React**
- **TypeScript**
- **Tailwind CSS**

### 4.2 Backend

Option A — хурдан MVP:

- **Supabase**
- PostgreSQL
- Supabase Auth
- Supabase Row Level Security

Option B — custom backend:

- Node.js / NestJS / Express
- PostgreSQL
- Prisma ORM
- JWT authentication

**Recommendation:** Эхний MVP-д Supabase + Next.js ашиглах нь хурдан.

### 4.3 Image Storage

- Cloudflare R2
- эсвэл Supabase Storage эхний prototype-д

### 4.4 Hosting

- Vercel — frontend
- Supabase — DB/Auth
- Cloudflare R2 — image storage

---

## 5. Core Data Model

### 5.1 Users

```text
users
- id
- email
- role: buyer | seller | admin
- full_name
- phone
- created_at
- updated_at
```

### 5.2 Shops

```text
shops
- id
- owner_user_id
- name
- slug
- description
- logo_url
- cover_image_url
- category_id
- location_city
- location_area
- address
- phone
- email
- instagram_url
- facebook_url
- line_url
- whatsapp_url
- website_url
- working_hours
- is_verified
- status: pending | approved | rejected | suspended
- created_at
- updated_at
```

### 5.3 Products

```text
products
- id
- shop_id
- category_id
- name
- slug
- description
- price
- currency
- main_image_url
- status: draft | pending | active | inactive | rejected
- availability: in_stock | out_of_stock | contact_seller
- created_at
- updated_at
```

### 5.4 Product Images

```text
product_images
- id
- product_id
- image_url
- thumbnail_url
- sort_order
- created_at
```

### 5.5 Categories

```text
categories
- id
- parent_id
- name
- slug
- description
- icon
- sort_order
- is_active
```

### 5.6 Analytics Events

```text
analytics_events
- id
- event_type: product_view | shop_view | contact_click | search
- shop_id
- product_id
- user_id nullable
- metadata json
- created_at
```

---

## 6. Page Structure

### 6.1 Buyer-facing pages

```text
/
/categories
/categories/[slug]
/shops
/shops/[shopSlug]
/products/[productSlug]
/search
/about
/contact
```

### 6.2 Seller dashboard pages

```text
/seller
/seller/profile
/seller/products
/seller/products/new
/seller/products/[id]/edit
/seller/analytics
/seller/settings
```

### 6.3 Admin pages

```text
/admin
/admin/shops
/admin/shops/[id]
/admin/products
/admin/products/[id]
/admin/categories
/admin/featured
```

---

## 7. Development Phases

## Phase 0 — Planning & Design

### Goal

Product-ийн scope тодорхой болгох, wireframe, database design, MVP feature list гаргах.

### Tasks

- Product requirements document бичих
- User personas тодорхойлох
- Sitemap гаргах
- Database schema draft гаргах
- Wireframe гаргах
- Brand name, logo placeholder сонгох
- UI style direction тодорхойлох

### Deliverables

- PRD markdown
- Database schema draft
- Figma/wireframe эсвэл simple UI mock
- MVP task backlog

---

## Phase 1 — Project Setup

### Goal

Next.js project, Supabase, basic layout, auth foundation бэлдэх.

### Tasks

- Next.js + TypeScript project үүсгэх
- Tailwind CSS setup хийх
- ESLint/Prettier setup хийх
- Supabase project үүсгэх
- Environment variables setup хийх
- Basic layout үүсгэх
- Header/footer үүсгэх
- Auth pages үүсгэх

### Deliverables

- Running local app
- Login/register page
- Basic navigation
- Supabase connection

---

## Phase 2 — Database & Auth

### Goal

User role, seller profile, admin role, RLS security setup хийх.

### Tasks

- Users/profile table үүсгэх
- Shops table үүсгэх
- Categories table үүсгэх
- Products table үүсгэх
- Product images table үүсгэх
- Analytics events table үүсгэх
- Supabase RLS policies бичих
- Role-based access control хийх

### Deliverables

- Working database schema
- Seller/admin role support
- Protected seller dashboard
- Protected admin dashboard

---

## Phase 3 — Seller Dashboard MVP

### Goal

Seller өөрийн business profile болон product-оо manage хийдэг болох.

### Tasks

- Seller onboarding flow
- Business profile form
- Shop profile edit
- Product list page
- Add product form
- Edit product form
- Delete/archive product
- Product status active/inactive
- Form validation

### Deliverables

- Seller profile үүсгэж чадна
- Product нэмэж чадна
- Product засаж чадна
- Product active/inactive болгож чадна

---

## Phase 4 — Image Upload & Optimization

### Goal

Product зураг upload хийх, resize/compress хийх, storage-д хадгалах.

### Tasks

- Image upload component
- File type validation
- File size limit
- R2/Supabase Storage integration
- Thumbnail үүсгэх
- WebP conversion хийх
- Main image сонгох
- Multiple images support optional

### Recommended image sizes

```text
thumbnail: 300px
card image: 800px
detail image: 1200px
format: WebP
quality: 70-85
```

### Deliverables

- Product image upload ажиллана
- Image URL database-д хадгалагдана
- Product card дээр image харагдана

---

## Phase 5 — Public Catalog

### Goal

Хэрэглэгч seller, product хайж хардаг public site бэлдэх.

### Tasks

- Homepage
- Product grid
- Category page
- Product detail page
- Shop profile page
- Search бар
- Category filter
- Location filter
- Empty state design
- Loading skeleton
- SEO metadata

### Deliverables

- Public хэрэглэгч product харж чадна
- Shop profile харж чадна
- Category/location-р filter хийж чадна

---

## Phase 6 — Contact Seller Flow

### Goal

Buyer seller-тэй амархан холбогдох боломжтой болгох.

### Tasks

- Call button
- Instagram link
- Facebook link
- LINE link
- WhatsApp link
- Email link
- Contact click analytics
- Product detail дээр contact section
- Shop profile дээр contact section

### Deliverables

- Buyer seller рүү шууд холбогдоно
- Contact click event хадгалагдана

---

## Phase 7 — Admin Moderation

### Goal

Platform quality хадгалах admin panel хийх.

### Tasks

- Pending shops list
- Approve/reject shop
- Pending products list
- Approve/reject product
- Category CRUD
- Featured product/shop management
- Flagged/spam product delete

### Deliverables

- Admin seller approve хийж чадна
- Admin product approve хийж чадна
- Public дээр зөвхөн approved content харагдана

---

## Phase 8 — Analytics & Seller Report

### Goal

Seller-д value харуулах basic analytics хийх.

### Tasks

- Product view tracking
- Shop view tracking
- Contact click tracking
- Seller dashboard analytics cards
- Top viewed products
- Monthly summary

### Deliverables

- Seller profile views харна
- Product views харна
- Contact clicks харна

---

## Phase 9 — Launch Preparation

### Goal

Эхний 20–50 seller-тэй soft launch хийх.

### Tasks

- Production deployment
- Domain setup
- Basic privacy policy
- Terms page
- Contact/support email
- Error monitoring
- Performance check
- Mobile responsive check
- Seed categories
- Demo shops/products оруулах

### Deliverables

- Live MVP
- Seller onboarding guide
- Admin moderation ready
- First seller outreach эхлэхэд бэлэн

---

## 8. Suggested MVP Timeline

### 6 долоо хоногийн хувилбар

```text
Week 1: Planning, schema, project setup
Week 2: Auth, seller profile, dashboard base
Week 3: Product CRUD, image upload
Week 4: Public catalog, shop/product pages
Week 5: Admin approval, contact flow, analytics
Week 6: Polish, testing, deployment, demo seller onboarding
```

### 10 долоо хоногийн илүү тайван хувилбар

```text
Week 1-2: Planning + design
Week 3: Project setup + auth
Week 4: Database + seller dashboard
Week 5: Product CRUD
Week 6: Image upload/optimization
Week 7: Public catalog/search/filter
Week 8: Admin moderation
Week 9: Analytics + seller report
Week 10: Testing, deployment, launch
```

---

## 9. Success Metrics

### MVP launch goal

```text
First 30 days:
- 20 sellers
- 300-500 products
- 1,000+ product views
- 50+ contact clicks
- 5+ sellers willing to continue using it
```

### Product metrics

- Number of approved shops
- Number of active products
- Product page views
- Shop page views
- Contact clicks
- Search queries
- Seller retention
- New products added per week

---

## 10. Risks & Solutions

### Risk 1: Seller product оруулахгүй байх

**Solution:** Эхний seller-үүдийн product upload-ийг өөрөө хийж өгөх.

### Risk 2: Product data замбараагүй болох

**Solution:** Admin approval + simple category + required fields.

### Risk 3: Хэрэглэгч байхгүй байх

**Solution:** Local Facebook group, Instagram, SEO, seller share links ашиглах.

### Risk 4: Seller update хийхгүй байх

**Solution:** Monthly report + reminder + easy dashboard.

### Risk 5: Зураг storage/traffic нэмэгдэх

**Solution:** WebP compression + Cloudflare R2 + image size limit.

---

# AI-д өгөх промптуудын жагсаалт

Доорх prompt-уудыг Cursor, GitHub Copilot, ChatGPT, Claude, эсвэл бусад AI coding assistant-д шат дараатай өгч болно.

---

## Prompt 1 — Product Requirements Document

```text
You are a senior product manager. Create a detailed PRD for a local business product catalog marketplace.

Context:
- The platform helps small local businesses create online shop profiles and upload products.
- Buyers can browse products by category and location.
- MVP does not include payment, cart, or delivery.
- Buyers contact sellers directly via phone, Instagram, Facebook, LINE, WhatsApp, or email.
- There are three roles: buyer, seller, admin.

Please include:
1. Product vision
2. Target users
3. User stories
4. MVP features
5. Non-MVP features
6. Success metrics
7. Assumptions
8. Risks
9. Launch plan
```

---

## Prompt 2 — Database Schema Design

```text
You are a senior database architect. Design a PostgreSQL database schema for a local multi-vendor product catalog platform.

Requirements:
- Users can have roles: buyer, seller, admin.
- Sellers own shops.
- Shops have profile information, location, contact links, verification status, and approval status.
- Shops can create products.
- Products have name, description, price, currency, images, category, status, and availability.
- Products and shops require admin approval before becoming public.
- Track analytics events: product_view, shop_view, contact_click, search.

Please provide:
1. Tables
2. Columns
3. Data types
4. Primary keys and foreign keys
5. Indexes
6. Suggested enum values
7. Row Level Security policy ideas for Supabase
```

---

## Prompt 3 — Next.js Project Setup

```text
You are a senior full-stack engineer. Generate a step-by-step setup plan for a Next.js 14+ application using TypeScript, Tailwind CSS, Supabase, and PostgreSQL.

The app is a local business product catalog marketplace.

Please include:
1. Folder structure
2. Required packages
3. Environment variables
4. App router structure
5. Supabase client setup
6. Auth middleware plan
7. Coding conventions
8. Suggested reusable components
```

---

## Prompt 4 — UI/UX Wireframe

```text
You are a senior UI/UX designer. Create a detailed wireframe description for a local business catalog marketplace.

Pages:
- Homepage
- Category page
- Product detail page
- Shop profile page
- Seller dashboard
- Add/edit product page
- Admin approval page

Design goals:
- Mobile-first
- Clean and simple
- Easy for non-technical small business owners
- Product images should be prominent
- Contact seller button should be obvious

Please describe layout, sections, components, and user flow for each page.
```

---

## Prompt 5 — Supabase Auth & Roles

```text
You are a Supabase expert. Design authentication and role-based authorization for a Next.js app.

Roles:
- buyer
- seller
- admin

Requirements:
- Any user can browse public approved products.
- Sellers can manage only their own shop and products.
- Admins can approve/reject shops and products.
- Only approved shops and active approved products appear publicly.

Please provide:
1. Auth flow
2. Database tables needed for profile/roles
3. RLS policies
4. Middleware logic
5. Edge cases
```

---

## Prompt 6 — Seller Dashboard Implementation

```text
You are a senior React/Next.js developer. Build a seller dashboard plan for a local product catalog platform.

Features:
- Seller onboarding
- Create/edit shop profile
- Product list
- Add product
- Edit product
- Archive/delete product
- Product active/inactive toggle
- Basic analytics cards

Please provide:
1. Page routes
2. Component breakdown
3. Form fields
4. Validation rules
5. API/database operations
6. Loading/error states
7. Empty states
```

---

## Prompt 7 — Product CRUD

```text
You are a senior full-stack engineer. Design and implement product CRUD for a Next.js + Supabase application.

Product fields:
- name
- description
- price
- currency
- category
- images
- availability
- status

Rules:
- Seller can create products only under their own shop.
- New products start as pending.
- Admin must approve before product becomes public.
- Seller can set product inactive.

Please provide code structure, form logic, database queries, and validation rules.
```

---

## Prompt 8 — Image Upload & Optimization

```text
You are a senior web engineer. Design image upload and optimization for a product catalog platform.

Requirements:
- Seller uploads product images.
- Validate file type and size.
- Convert to WebP.
- Generate thumbnail, card image, and detail image.
- Store images in Cloudflare R2 or Supabase Storage.
- Save image URLs in PostgreSQL.

Please provide:
1. Upload flow
2. Client-side validation
3. Server-side validation
4. Image resizing strategy
5. Storage path convention
6. Security considerations
7. Error handling
```

---

## Prompt 9 — Public Catalog Pages

```text
You are a frontend engineer. Design public catalog pages for a local business product marketplace.

Pages:
- Homepage
- Product listing page
- Category page
- Search results page
- Product detail page
- Shop profile page

Requirements:
- Only show approved shops and active approved products.
- Support category filter.
- Support location filter.
- Support search.
- Mobile-first UI.
- Contact seller CTA.
- SEO-friendly metadata.

Please provide component structure, data fetching approach, URL structure, and UI states.
```

---

## Prompt 10 — Admin Moderation

```text
You are a senior full-stack developer. Design an admin moderation panel for a local multi-vendor catalog platform.

Admin features:
- View pending shops
- Approve/reject shops
- View pending products
- Approve/reject products
- Manage categories
- Feature shops/products
- Suspend shops

Please provide:
1. Admin routes
2. Data model fields needed
3. UI layout
4. Actions and confirmation modals
5. Audit log recommendation
6. Security/RLS considerations
```

---

## Prompt 11 — Search & Filtering

```text
You are a search engineer. Design search and filtering for a local product catalog marketplace.

Requirements:
- Search products by name and description.
- Filter by category.
- Filter by city/area.
- Sort by newest, popular, price low-high, price high-low.
- Only public approved products should appear.

Please provide:
1. PostgreSQL query approach
2. Indexing strategy
3. URL query parameters
4. Frontend filter UI
5. Performance considerations
6. Future upgrade path to Meilisearch/Algolia
```

---

## Prompt 12 — Analytics Tracking

```text
You are a product analytics engineer. Design basic analytics for a seller dashboard.

Events:
- product_view
- shop_view
- contact_click
- search

Requirements:
- Track event type, product_id, shop_id, user_id nullable, metadata, timestamp.
- Show seller analytics: profile views, product views, contact clicks, top products.
- Avoid collecting sensitive personal information.

Please provide:
1. Event schema
2. Tracking implementation plan
3. Dashboard metrics
4. Query examples
5. Privacy considerations
```

---

## Prompt 13 — Contact Seller Flow

```text
You are a UX and frontend engineer. Design a contact seller flow for a product catalog platform.

Contact methods:
- Phone
- Email
- Instagram
- Facebook
- LINE
- WhatsApp
- Website

Requirements:
- Product detail page should have a visible contact CTA.
- Shop profile page should show all available contact methods.
- Track contact_click events.
- Must work well on mobile.

Please provide UI component design, link formats, validation rules, and analytics tracking plan.
```

---

## Prompt 14 — SEO Plan

```text
You are an SEO specialist. Create an SEO plan for a local business product catalog marketplace.

Requirements:
- Product pages should be indexable.
- Shop profile pages should be indexable.
- Category/location pages should be SEO-friendly.
- Generate metadata dynamically.
- Use structured data where appropriate.

Please include:
1. URL structure
2. Metadata rules
3. Sitemap generation
4. Robots.txt plan
5. Structured data suggestions
6. Local SEO strategy
```

---

## Prompt 15 — Testing Plan

```text
You are a QA engineer. Create a testing plan for a local product catalog MVP.

Areas:
- Authentication
- Seller onboarding
- Product CRUD
- Image upload
- Public product listing
- Search/filter
- Admin approval
- Contact seller buttons
- Mobile responsiveness
- Permissions and security

Please provide manual test cases, edge cases, and recommended automated tests.
```

---

## Prompt 16 — Deployment Plan

```text
You are a DevOps engineer. Create a deployment plan for a Next.js + Supabase local marketplace app.

Stack:
- Next.js frontend
- Supabase database/auth
- Cloudflare R2 or Supabase Storage
- Vercel hosting

Please include:
1. Environment variables
2. Build and deployment steps
3. Domain setup
4. Storage configuration
5. Database migration plan
6. Monitoring and logging
7. Backup strategy
8. Rollback plan
```

---

## Prompt 17 — Seller Onboarding Content

```text
You are a growth marketer. Create seller onboarding content for small local businesses joining a product catalog platform.

Please write:
1. Short pitch message
2. Instagram DM template
3. Facebook group post
4. Seller onboarding checklist
5. Founding seller offer
6. FAQ for sellers
7. Monthly report message template

Tone: friendly, simple, non-technical.
```

---

## Prompt 18 — Monetization Plan

```text
You are a startup business strategist. Create a monetization plan for a local business catalog marketplace.

Context:
- MVP starts free.
- Sellers are small local businesses.
- No payment/checkout in MVP.
- Revenue can come from subscriptions, featured listings, verified badges, and promotions.

Please provide:
1. Pricing tiers
2. Free plan limitations
3. Paid plan benefits
4. Promotion products
5. When to start charging
6. Risks of charging too early
7. First 100 seller monetization strategy
```

---

## Prompt 19 — Security Review

```text
You are a security engineer. Review a Next.js + Supabase product catalog marketplace architecture.

Features:
- Public product browsing
- Seller dashboard
- Product image upload
- Admin moderation
- Contact links

Please identify security risks and provide mitigations for:
1. Authentication
2. Authorization/RLS
3. File upload
4. XSS
5. Spam/fake sellers
6. Admin access
7. Data privacy
8. Rate limiting
```

---

## Prompt 20 — MVP Backlog

```text
You are a technical project manager. Convert the following product plan into a prioritized MVP backlog.

Product:
Local business product catalog marketplace.

Roles:
- buyer
- seller
- admin

MVP features:
- Public catalog
- Shop profiles
- Product pages
- Seller dashboard
- Product CRUD
- Image upload
- Admin approval
- Contact seller buttons
- Basic analytics

Please create:
1. Epics
2. User stories
3. Acceptance criteria
4. Priority: P0/P1/P2
5. Estimated effort: S/M/L
6. Suggested sprint plan
```

---

# 11. First Build Order

Хэрэв AI coding assistant ашиглаж эхлэх бол дараах дарааллаар явбал хамгийн зөв.

```text
1. Prompt 1 — PRD
2. Prompt 2 — Database Schema
3. Prompt 3 — Project Setup
4. Prompt 5 — Supabase Auth & Roles
5. Prompt 6 — Seller Dashboard
6. Prompt 7 — Product CRUD
7. Prompt 8 — Image Upload
8. Prompt 9 — Public Catalog
9. Prompt 10 — Admin Moderation
10. Prompt 12 — Analytics
11. Prompt 16 — Deployment
```

---

# 12. Final MVP Definition

MVP бэлэн болсон гэж үзэх нөхцөл:

```text
- Admin 5-10 category үүсгэж чадна.
- Seller бүртгүүлж shop profile үүсгэж чадна.
- Seller product зурагтай upload хийж чадна.
- Admin shop/product approve хийж чадна.
- Public user category/location/search-р product олж чадна.
- Product detail дээр contact seller button ажиллана.
- Shop profile page ажиллана.
- Seller өөрийн product view/contact click analytics харж чадна.
- Site mobile дээр хэвийн ажиллана.
- Production дээр domain-тэй publish болсон байна.
```

---

# 13. Дараагийн алхам

1. Project name сонгох
2. Target location сонгох
3. Эхний category сонгох
4. 20 seller-ийн list гаргах
5. Demo shop page design хийх
6. MVP development эхлүүлэх
7. First seller outreach хийх

