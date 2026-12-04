import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://wymsoqrqptqdggcjrtlg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vH-Aeq3uxb82hnHBqLgvVQ_KO-YTrnE";

export const qrivoraSupabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export async function getAccessToken(): Promise<string | null> {
  try {
    const { data, error } = await qrivoraSupabase.auth.getSession();
    if (error) return null;
    return data.session?.access_token ?? null;
  } catch {
    // A blocked browser storage API must not prevent guest Social QR creation.
    return null;
  }
}
