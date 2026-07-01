// ===================================================================
// ShandMarket — P0 Security SQL Migration via Supabase REST API
// IPv6-р pg шууд холбогдох боломжгүй тул REST API ашиглана
// ===================================================================

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co'
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'REPLACE_WITH_SERVICE_ROLE_KEY'

const headers = {
  'Content-Type': 'application/json',
  'apikey': SERVICE_ROLE_KEY,
  'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
  'Prefer': 'return=representation',
}

// 1-р арга: Supabase pg-meta API endpoint ашиглах 
async function runSQLViaPgMeta(sql, label) {
  console.log(`🔄 ${label}...`)
  
  const res = await fetch(`${SUPABASE_URL}/pg/query`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: sql }),
  })

  if (res.ok) {
    const data = await res.json()
    console.log(`   ✅ ${label} — Амжилттай!`)
    return { ok: true, data }
  }

  // Fallback: /rest/v1/rpc endpoint
  const res2 = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ sql_query: sql }),
  })

  if (res2.ok) {
    console.log(`   ✅ ${label} — Амжилттай! (rpc)`)
    return { ok: true }
  }

  const errText = await res.text()
  console.log(`   ❌ ${label} — Алдаа: ${res.status}`)
  return { ok: false, error: errText }
}

// Helper: SQL functions-ийг нэг нэгээр ажиллуулах
const MIGRATIONS = [
  {
    label: '[1/6] handle_new_user() — admin role хориглох',
    sql: `
      CREATE OR REPLACE FUNCTION public.handle_new_user()
      RETURNS trigger AS $$
      BEGIN
          INSERT INTO public.profiles (id, email, full_name, role)
          VALUES (
              new.id,
              new.email,
              COALESCE(new.raw_user_meta_data->>'full_name', ''),
              CASE 
                  WHEN COALESCE(new.raw_user_meta_data->>'role', 'buyer') IN ('buyer', 'seller') 
                  THEN COALESCE(new.raw_user_meta_data->>'role', 'buyer')
                  ELSE 'buyer'
              END
          );
          RETURN new;
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `
  },
  {
    label: '[2/6] check_is_admin() — app_metadata руу шилжүүлэх',
    sql: `
      CREATE OR REPLACE FUNCTION public.check_is_admin()
      RETURNS BOOLEAN AS $$
      BEGIN
          RETURN (
              auth.jwt() ->> 'role' = 'service_role' OR
              coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
          );
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `
  },
  {
    label: '[3/6] check_is_seller_or_admin() — app_metadata руу шилжүүлэх',
    sql: `
      CREATE OR REPLACE FUNCTION public.check_is_seller_or_admin()
      RETURNS BOOLEAN AS $$
      BEGIN
          RETURN (
              auth.jwt() ->> 'role' = 'service_role' OR
              coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('seller', 'admin')
          );
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `
  },
  {
    label: '[4/6] Performance indexes нэмэх',
    sql: `
      CREATE INDEX IF NOT EXISTS idx_products_shop_id ON products(shop_id);
      CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
      CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
      CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
      CREATE INDEX IF NOT EXISTS idx_shops_status ON shops(status);
      CREATE INDEX IF NOT EXISTS idx_shops_slug ON shops(slug);
      CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON shops(owner_id);
      CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
      CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);
      CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
    `
  },
  {
    label: '[5/6] Storage RLS policies засах',
    sql: `
      DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
      DROP POLICY IF EXISTS "Authenticated Upload Access" ON storage.objects;
      DROP POLICY IF EXISTS "Authenticated Update and Delete Access" ON storage.objects;
      DROP POLICY IF EXISTS "Owner Update and Delete Access" ON storage.objects;
      DROP POLICY IF EXISTS "Owner Delete Access" ON storage.objects;
      
      CREATE POLICY "Public Read Access" ON storage.objects
          FOR SELECT USING (bucket_id = 'product-images');
      CREATE POLICY "Authenticated Upload Access" ON storage.objects
          FOR INSERT WITH CHECK (
              bucket_id = 'product-images' AND
              auth.role() = 'authenticated'
          );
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
    `
  },
  {
    label: '[6/6] Profiles role update хамгаалах',
    sql: `
      DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
      DROP POLICY IF EXISTS "Users can update own non-role profile data" ON profiles;
      CREATE POLICY "Users can update own non-role profile data" ON profiles
          FOR UPDATE USING (auth.uid() = id)
          WITH CHECK (
              auth.uid() = id AND
              role = (SELECT role FROM profiles WHERE id = auth.uid())
          );
    `
  },
]

async function main() {
  console.log('🚀 ShandMarket SQL Migration эхэлж байна...\n')
  
  // Эхлээд pg-meta endpoint шалгах
  let apiEndpoint = null
  
  // /pg/query endpoint шалгах
  const test1 = await fetch(`${SUPABASE_URL}/pg/query`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: 'SELECT 1 as test' }),
  })
  
  if (test1.ok) {
    apiEndpoint = 'pg-meta'
    console.log('✅ pg-meta API endpoint ажиллаж байна!\n')
  } else {
    console.log(`⚠️ pg-meta endpoint: ${test1.status} ${await test1.text().then(t => t.substring(0, 100))}`)
    
    // /rest/v1/rpc endpoint шалгах — exec_sql function үүсгэх хэрэгтэй
    // Шууд SQL бичих боломжтой endpoint хайх
    const test2 = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      },
    })
    
    if (test2.ok) {
      console.log('ℹ️ REST API ажиллаж байна, гэхдээ SQL шууд ажиллуулах endpoint олдсонгүй.')
      console.log('   Supabase Pooler (transaction mode) ашиглаж үзнэ...\n')
    }
  }
  
  if (apiEndpoint === 'pg-meta') {
    // pg-meta endpoint-р бүх migration ажиллуулах
    let success = 0
    let failed = 0
    for (const m of MIGRATIONS) {
      const result = await runSQLViaPgMeta(m.sql, m.label)
      if (result.ok) success++
      else failed++
    }
    
    console.log(`\n${'='.repeat(50)}`)
    console.log(`🎉 Дууслаа! Амжилттай: ${success}, Алдаатай: ${failed}`)
    console.log('='.repeat(50))
  } else {
    // pg pooler (transaction mode) ашиглаж үзэх
    console.log('🔄 Supabase pooler (transaction mode) ашиглаж холбогдож байна...')
    
    let pg;
    try {
      pg = require('pg')
    } catch {
      console.log('❌ pg module олдсонгүй')
      return
    }

    // Pooler host: IPv4 дэмждэг
    const poolerHost = 'aws-0-ap-southeast-1.pooler.supabase.com'
    
    // DNS шалгах
    const dns = require('dns')
    try {
      const addresses = await new Promise((resolve, reject) => {
        dns.resolve4(poolerHost, (err, addrs) => {
          if (err) reject(err)
          else resolve(addrs)
        })
      })
      console.log(`   Pooler IPv4: ${addresses.join(', ')}`)
    } catch {
      console.log('   ⚠️ Pooler IPv4 олдсонгүй, IPv6 шалгаж байна...')
    }

    const client = new pg.Client({
      host: poolerHost,
      port: 6543,
      database: 'postgres',
      user: 'postgres.lzhloisewnwiioghabbd',
      password: 'Aej4bEmBjDBtwtnP',
      ssl: { rejectUnauthorized: false }
    })

    try {
      await client.connect()
      console.log('✅ Pooler-р амжилттай холбогдлоо!\n')

      let success = 0
      let failed = 0

      for (const m of MIGRATIONS) {
        try {
          console.log(`🔄 ${m.label}...`)
          await client.query(m.sql)
          console.log(`   ✅ Амжилттай!`)
          success++
        } catch (e) {
          console.log(`   ❌ Алдаа: ${e.message}`)
          failed++
        }
      }

      console.log(`\n${'='.repeat(50)}`)
      console.log(`🎉 Дууслаа! Амжилттай: ${success}, Алдаатай: ${failed}`)
      console.log('='.repeat(50))

      // Баталгаажуулах
      const { rows } = await client.query(`
        SELECT routine_name 
        FROM information_schema.routines 
        WHERE routine_schema = 'public' AND routine_type = 'FUNCTION'
        ORDER BY routine_name;
      `)
      console.log('\n📋 Public functions:', rows.map(r => r.routine_name).join(', '))

      const { rows: idxRows } = await client.query(`
        SELECT indexname FROM pg_indexes 
        WHERE schemaname = 'public' AND indexname LIKE 'idx_%'
        ORDER BY indexname;
      `)
      console.log('📋 Custom indexes:', idxRows.map(r => r.indexname).join(', '))

    } catch (err) {
      console.error('❌ Pooler холболтын алдаа:', err.message)
      console.log('\n💡 Тусламж: Supabase Dashboard > Settings > Database > Connection Pooling-ээс host, port зэргийг шалгана уу.')
    } finally {
      await client.end()
      console.log('\n🔒 Холболт хаагдлаа.')
    }
  }
}

main().catch(console.error)
