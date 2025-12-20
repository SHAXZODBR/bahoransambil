import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only create client if environment variables are set
export const supabase: SupabaseClient | null =
    supabaseUrl && supabaseAnonKey
        ? createClient(supabaseUrl, supabaseAnonKey)
        : null;

// Types
export interface SiteConfig {
    id: string;
    key: string;
    value: Record<string, unknown>;
    updated_at: string;
}

export interface GalleryImage {
    id: string;
    url: string;
    alt: string;
    created_at: string;
}

export interface TeamMember {
    id: string;
    name: string;
    position: string;
    bio: string | null;
    image_url: string | null;
    display_order: number;
    created_at: string;
}

export interface NewsArticle {
    id: string;
    title: string;
    excerpt: string;
    content: string | null;
    date: string;
    image_url: string | null;
    created_at: string;
}

// Check if Supabase is configured
export function isSupabaseConfigured(): boolean {
    return supabase !== null;
}

// ============ Site Config CRUD ============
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

// ============ Gallery Images CRUD ============
export async function getGalleryImages(): Promise<GalleryImage[]> {
    if (!supabase) return [];

    const { data, error } = await supabase
        .from('gallery_images')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching gallery:', error);
        return [];
    }
    return data || [];
}

export async function addGalleryImage(url: string, alt: string): Promise<GalleryImage | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('gallery_images')
        .insert({ url, alt })
        .select()
        .single();

    if (error) {
        console.error('Error adding gallery image:', error);
        return null;
    }
    return data;
}

export async function updateGalleryImage(id: string, updates: Partial<GalleryImage>): Promise<GalleryImage | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('gallery_images')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating gallery image:', error);
        return null;
    }
    return data;
}

export async function deleteGalleryImage(id: string): Promise<boolean> {
    if (!supabase) return false;

    const { error } = await supabase
        .from('gallery_images')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting gallery image:', error);
        return false;
    }
    return true;
}

// ============ Team Members CRUD ============
export async function getTeamMembers(): Promise<TeamMember[]> {
    if (!supabase) return [];

    const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        console.error('Error fetching team:', error);
        return [];
    }
    return data || [];
}

export async function addTeamMember(member: Omit<TeamMember, 'id' | 'created_at'>): Promise<TeamMember | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('team_members')
        .insert(member)
        .select()
        .single();

    if (error) {
        console.error('Error adding team member:', error);
        return null;
    }
    return data;
}

export async function updateTeamMember(id: string, updates: Partial<TeamMember>): Promise<TeamMember | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('team_members')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating team member:', error);
        return null;
    }
    return data;
}

export async function deleteTeamMember(id: string): Promise<boolean> {
    if (!supabase) return false;

    const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting team member:', error);
        return false;
    }
    return true;
}

// ============ News Articles CRUD ============
export async function getNewsArticles(): Promise<NewsArticle[]> {
    if (!supabase) return [];

    const { data, error } = await supabase
        .from('news_articles')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching news:', error);
        return [];
    }
    return data || [];
}

export async function addNewsArticle(article: Omit<NewsArticle, 'id' | 'created_at'>): Promise<NewsArticle | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('news_articles')
        .insert(article)
        .select()
        .single();

    if (error) {
        console.error('Error adding news article:', error);
        return null;
    }
    return data;
}

export async function updateNewsArticle(id: string, updates: Partial<NewsArticle>): Promise<NewsArticle | null> {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from('news_articles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating news article:', error);
        return null;
    }
    return data;
}

export async function deleteNewsArticle(id: string): Promise<boolean> {
    if (!supabase) return false;

    const { error } = await supabase
        .from('news_articles')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting news article:', error);
        return false;
    }
    return true;
}

// ============ Image Upload ============
export async function uploadImage(file: File, folder: string = 'gallery'): Promise<string | null> {
    if (!supabase) return null;

    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(fileName, file);

    if (uploadError) {
        console.error('Error uploading image:', uploadError);
        return null;
    }

    const { data } = supabase.storage
        .from('images')
        .getPublicUrl(fileName);

    return data.publicUrl;
}

export async function deleteImage(url: string): Promise<boolean> {
    if (!supabase) return false;

    // Extract path from URL
    const urlParts = url.split('/storage/v1/object/public/images/');
    if (urlParts.length < 2) return false;

    const path = urlParts[1];

    const { error } = await supabase.storage
        .from('images')
        .remove([path]);

    if (error) {
        console.error('Error deleting image:', error);
        return false;
    }
    return true;
}
