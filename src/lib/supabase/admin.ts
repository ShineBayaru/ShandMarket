import { createClient } from '@supabase/supabase-js'

// Server-side-д зөвхөн ашиглах admin client
// Энэ client нь RLS-ийг тойрч ажиллах тул зөвхөн Server Actions/API routes-д ашиглах!
// ХЭЗЭЭ Ч client-side-д ашиглахгүй!
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL болон SUPABASE_SERVICE_ROLE_KEY environment variable-ууд тохируулагдаагүй байна.'
    )
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
