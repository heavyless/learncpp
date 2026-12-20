/* ==========================================================================
   easycompcode.com — Public Client Configuration
   Note: Only PUBLIC values go here (Supabase URL & anon/publishable key).
   NEVER put service_role keys or OAuth client secrets in frontend code!
   Data isolation is enforced server-side by PostgreSQL Row Level Security
   (see supabase/schema.sql).
   ========================================================================== */
window.ECC_CONFIG = {
  SITE_NAME: 'easycompcode.com',
  SUPABASE_URL: '',      // например: 'https://abcdefghijkl.supabase.co'
  SUPABASE_ANON_KEY: ''  // публичный anon / publishable ключ из Project Settings -> API
};
