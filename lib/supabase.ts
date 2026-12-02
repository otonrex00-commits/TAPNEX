import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

const SUPABASE_URL = "https://hrockkdftrcxthmhifzd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BgJ5lV4BTLD50zTuHDbESA_FeetpEZt";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});