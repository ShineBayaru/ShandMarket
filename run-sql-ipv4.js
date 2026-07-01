// ===================================================================
// АНХААРУУЛГА: Энэ файлыг ШУУД ажиллуулахгүй!
// Доорх SQL-ийг Supabase Dashboard > SQL Editor дээр ажиллуулна уу.
// ===================================================================

/*
HARDCODED НУУЦ ҮГ УСТГАГДСАН — Аюулгүй байдлын шалтгаанаар.
Хуучин нууц үгийг Supabase Dashboard > Settings > Database-ээс солино уу.

Доорх Storage RLS policy-үүдийг Supabase SQL Editor-т ажиллуулна уу:
*/

const STORAGE_POLICIES_SQL = `
-- 1. Хуучин дүрмүүдийг устгах
DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update and Delete Access" ON storage.objects;

-- 2. Нийтэд зургийг харах (унших) эрх олгох
CREATE POLICY "Public Read Access" ON storage.objects
    FOR SELECT USING (bucket_id = 'product-images');

-- 3. Нэвтэрсэн хэрэглэгчдэд зураг хуулах (нэмэх) эрх олгох
CREATE POLICY "Authenticated Upload Access" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'product-images' AND
        auth.role() = 'authenticated'
    );

-- 4. Нэвтэрсэн хэрэглэгчдэд ЗӨВХӨН ӨӨРИЙН зургийг засах/устгах эрх олгох
-- АЮУЛГҮЙ БАЙДАЛ: auth.uid()-г folder path-тай тулгаж шалгана
CREATE POLICY "Owner Update and Delete Access" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'product-images' AND
        auth.role() = 'authenticated' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Owner Delete Access" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'product-images' AND
        auth.role() = 'authenticated' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );
`;

console.log('Дараах SQL-ийг Supabase Dashboard > SQL Editor дээр ажиллуулна уу:')
console.log(STORAGE_POLICIES_SQL)
