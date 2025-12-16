import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only create client if environment variables are set
export const supabase: SupabaseClient | null =
    supabaseUrl && supabaseAnonKey
        ? createClient(supabaseUrl, supabaseAnonKey)
        : null;

// Types for site configuration
export interface SiteConfig {
    id: string;
    key: string;
    value: Record<string, unknown>;
    updated_at: string;
}

// Helper functions for CRUD operations
export async function getSiteConfig(key: string) {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('site_config')
        .select('*')
        .eq('key', key)
        .single();

    if (error) {
        console.error('Error fetching config:', error);
        return null;
    }
    return data?.value;
}

export async function getAllSiteConfig() {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('site_config')
        .select('*');

    if (error) {
        console.error('Error fetching all config:', error);
        return null;
    }

    // Convert array to object keyed by 'key' field
    const config: Record<string, unknown> = {};
    data?.forEach((item) => {
        config[item.key] = item.value;
    });
    return config;
}

export async function updateSiteConfig(key: string, value: Record<string, unknown>) {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('site_config')
        .upsert({
            key,
            value,
            updated_at: new Date().toISOString()
        }, {
            onConflict: 'key'
        })
        .select();

    if (error) {
        console.error('Error updating config:', error);
        return null;
    }
    return data;
}

export async function updateAllSiteConfig(configs: Record<string, Record<string, unknown>>) {
    if (!supabase) return false;

    const promises = Object.entries(configs).map(([key, value]) =>
        updateSiteConfig(key, value)
    );

    const results = await Promise.all(promises);
    return results.every(result => result !== null);
}

// Check if Supabase is configured
export function isSupabaseConfigured(): boolean {
    return supabase !== null;
}
