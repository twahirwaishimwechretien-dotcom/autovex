// ==========================================
// AUTOVEX - SUPABASE CONNECTION
// ==========================================

const SUPABASE_URL = "https://mwpqdvfratffkpwpnevw.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_sHeT4mlQMPL1RDHRgI-IWQ_kKkyss0k";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);