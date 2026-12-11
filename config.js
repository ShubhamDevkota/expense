const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

let supabaseClient = null;
let supabaseConfigError = null;

try {
  if (
    !SUPABASE_URL ||
    SUPABASE_URL.startsWith("YOUR_") ||
    !SUPABASE_ANON_KEY ||
    SUPABASE_ANON_KEY.startsWith("YOUR_")
  ) {
    supabaseConfigError =
      "Supabase is not configured yet. Set SUPABASE_URL and SUPABASE_ANON_KEY in config.js.";
  } else if (!window.supabase || typeof window.supabase.createClient !== "function") {
    supabaseConfigError = "Supabase JavaScript SDK v2 failed to load.";
  } else {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (error) {
  supabaseConfigError = error && error.message ? error.message : "Failed to initialize Supabase client.";
}
