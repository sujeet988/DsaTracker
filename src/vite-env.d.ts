/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_SIGNIN?: string;
  readonly VITE_ADMIN_EMAIL?: string;
  readonly VITE_ADMIN_PASSWORD?: string;
  readonly VITE_ADMIN_NAME?: string;
  readonly VITE_BACKEND?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_USE_API?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_DEMO_MODE?: string;
  readonly VITE_DEMO_GOOGLE_EMAIL?: string;
  readonly VITE_DEMO_GOOGLE_NAME?: string;
  readonly VITE_DEMO_ADMIN_EMAILS?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
