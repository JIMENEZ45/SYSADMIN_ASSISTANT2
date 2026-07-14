import 'server-only'

import { createClient } from '@supabase/supabase-js'

/**
 * Service-role client. ONLY for server-side code (server actions / route handlers).
 * Bypasses RLS — used for the token-based RSVP flow where families are not
 * authenticated users. Never expose this client or its key to the browser.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
