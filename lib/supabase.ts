    import { createClient } from '@supabase/supabase-js';

    // Ganti dengan URL dan Anon Key dari proyek Supabase Anda
    const supabaseUrl = 'https://hhjojfrolxulbgsaaala.supabase.co'; 
    const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhoam9qZnJvbHh1bGJnc2FhYWxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1ODcxNjksImV4cCI6MjA3NjE2MzE2OX0.xY_CWL4ljb0gt7kTF-5mbMxIOY7O4VsjZ5r8jlgTzSw';

    // Pastikan Anda menggunakan variabel lingkungan untuk keamanan di aplikasi produksi
    // const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
    // const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

    export const supabase = createClient(supabaseUrl, supabaseAnonKey);
    
