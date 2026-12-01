import { createClient } from '@supabase/supabase-js';

// Санитизация: вырезаем пробелы/переносы, которые могли попасть при копировании ключа.
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').replace(/\s+/g, '');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);