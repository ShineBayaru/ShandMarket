-- ==========================================
-- SHANDMARKET DATABASE SCHEMA & RLS POLICIES
-- Phase 2 — Database & Auth
-- ==========================================

-- 1. EXTENSIONS
-- UUID үүсгэхэд ашиглах сан
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS & CUSTOM TYPES
-- Хэрэглэгчийн эрхүүд: buyer (худалдан авагч), seller (худалдагч/бизнес), admin (админ)
-- (Тайлбар: Postgres дээр ENUM ашиглаж болох ч CHECK constraint нь өөрчлөхөд илүү хялбар байдаг тул текст хэлбэрээр хадгална)

-- 3. TABLES

-- 3.1 PROFILES (Users)
-- Supabase auth.users-тэй 1:1 харьцаатай холбогдох хэрэглэгчийн мэдээлэл
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'buyer' CONSTRAINT check_profile_role CHECK (role IN ('buyer', 'seller', 'admin')),
    full_name TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Profiles хүснэгтийн RLS-ийг идэвхжүүлэх
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3.2 CATEGORIES
-- Барааны болон дэлгүүрийн ангилал (Жишээ нь: Хүнс, Гар урлал, Гоо сайхан гм)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT, -- Lucide icon-ы нэр эсвэл SVG зам
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- 3.3 SHOPS
-- Бизнесийн мэдээлэл (Дэлгүүрүүд)
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    logo_url TEXT,
    cover_image_url TEXT,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    location_city TEXT NOT NULL, -- Жишээ нь: Сайншанд
    location_area TEXT, -- Жишээ нь: 1-р баг, Зүүн өмнөд хэсэг
    address TEXT,
    phone TEXT,
    email TEXT,
    instagram_url TEXT,
    facebook_url TEXT,
    line_url TEXT,
    whatsapp_url TEXT,
    website_url TEXT,
    working_hours TEXT, -- Жишээ нь: 09:00 - 20:00
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'pending' CONSTRAINT check_shop_status CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- 3.4 PRODUCTS
-- Бараа бүтээгдэхүүнүүд
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL, -- Дэлгүүр дотор давхцаж болно, эсвэл UNIQUE байна
    description TEXT,
    price NUMERIC(12, 2), -- Барааны үнэ
    currency TEXT NOT NULL DEFAULT 'MNT',
    main_image_url TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CONSTRAINT check_product_status CHECK (status IN ('draft', 'pending', 'active', 'inactive', 'rejected')),
    availability TEXT NOT NULL DEFAULT 'in_stock' CONSTRAINT check_product_availability CHECK (availability IN ('in_stock', 'out_of_stock', 'contact_seller')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_shop_product_slug UNIQUE (shop_id, slug)
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 3.5 PRODUCT IMAGES
-- Барааны нэмэлт зургууд
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

-- 3.6 ANALYTICS EVENTS
-- Статистик, дүн шинжилгээний лог (Бараа үзсэн, дэлгүүр үзсэн, холбогдох товч дарсан)
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL CONSTRAINT check_event_type CHECK (event_type IN ('product_view', 'shop_view', 'contact_click', 'search')),
    shop_id UUID REFERENCES public.shops(id) ON DELETE SET NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;


-- 4. FUNCTIONS & TRIGGERS

-- 4.1 Шинэ хэрэглэгч бүртгүүлэхэд автоматаар 'profiles' хүснэгтэд мэдээллийг нь нэмэх trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', ''),
        -- АЮУЛГҮЙ БАЙДАЛ: Зөвхөн buyer/seller role-г зөвшөөрнө
        -- 'admin' role-г бүртгэлээр дамжуулан тохируулахыг хориглоно
        CASE 
            WHEN COALESCE(new.raw_user_meta_data->>'role', 'buyer') IN ('buyer', 'seller') 
            THEN COALESCE(new.raw_user_meta_data->>'role', 'buyer')
            ELSE 'buyer'
        END
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger холболт
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4.2 Шинэчлэгдсэн хугацааг (updated_at) автоматаар шинэчлэх функц
CREATE OR REPLACE FUNCTION public.handle_update_timestamp()
RETURNS trigger AS $$
BEGIN
    new.updated_at = NOW();
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Хүснэгтүүдэд timestamp trigger нэмэх
CREATE OR REPLACE TRIGGER update_profiles_timestamp BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
CREATE OR REPLACE TRIGGER update_categories_timestamp BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
CREATE OR REPLACE TRIGGER update_shops_timestamp BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();
CREATE OR REPLACE TRIGGER update_products_timestamp BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.handle_update_timestamp();

-- 4.3 RLS-д зориулсан аюулгүй байдлын туслах функцүүд (JWT claims ашиглан хязгааргүй давталтаас сэргийлнэ)
-- АЮУЛГҮЙ БАЙДАЛ: app_metadata ашиглана (зөвхөн server-side-д тохируулагддаг)
-- user_metadata-г клиент талаас өөрчлөх боломжтой тул АШИГЛАХГҮЙ!
CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (
        auth.jwt() ->> 'role' = 'service_role' OR
        coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.check_is_seller_or_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (
        auth.jwt() ->> 'role' = 'service_role' OR
        coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('seller', 'admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 5. ROW LEVEL SECURITY (RLS) POLICIES

-- 5.1 Profiles (Хэрэглэгчид)
CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins have full access to profiles" ON public.profiles
    FOR ALL USING (public.check_is_admin());

-- 5.2 Categories (Ангилал)
CREATE POLICY "Anyone can view active categories" ON public.categories
    FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins have full access to categories" ON public.categories
    FOR ALL USING (public.check_is_admin());

-- 5.3 Shops (Дэлгүүрүүд)
CREATE POLICY "Anyone can view approved shops" ON public.shops
    FOR SELECT USING (status = 'approved');

CREATE POLICY "Owners can view their own shops" ON public.shops
    FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Sellers can insert shops" ON public.shops
    FOR INSERT WITH CHECK (
        auth.uid() = owner_id AND
        public.check_is_seller_or_admin()
    );

CREATE POLICY "Owners can update their own shops" ON public.shops
    FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Admins have full access to shops" ON public.shops
    FOR ALL USING (public.check_is_admin());

-- 5.4 Products (Бараанууд)
CREATE POLICY "Anyone can view active products of approved shops" ON public.products
    FOR SELECT USING (
        status = 'active' AND
        EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = shop_id AND status = 'approved'
        )
    );

CREATE POLICY "Owners can view their own products" ON public.products
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = shop_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Owners can insert products for their own shops" ON public.products
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = shop_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Owners can update products for their own shops" ON public.products
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = shop_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Owners can delete products of their own shops" ON public.products
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = shop_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Admins have full access to products" ON public.products
    FOR ALL USING (public.check_is_admin());

-- 5.5 Product Images (Барааны зургууд)
CREATE POLICY "Anyone can view product images" ON public.product_images
    FOR SELECT USING (TRUE);

CREATE POLICY "Owners can manage images for their products" ON public.product_images
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.products p
            JOIN public.shops s ON p.shop_id = s.id
            WHERE p.id = product_id AND s.owner_id = auth.uid()
        )
    );

-- 5.6 Analytics Events (Дүн шинжилгээ)
CREATE POLICY "Anyone can insert analytics events" ON public.analytics_events
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Owners can view their own shop analytics" ON public.analytics_events
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.shops
            WHERE id = shop_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all analytics" ON public.analytics_events
    FOR SELECT USING (public.check_is_admin());
