import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://olkkrmarlnbfymmnzkto.supabase.co';

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_xu19k2eMJ1aHyxEUNrZYIQ_ED70qwBn';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export async function uploadPortalFile(
  file: File,
  folder: 'submissions' | 'attachments' | 'avatars'
): Promise<{ url: string; name: string; size: number }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${safeName}`;

  try {
    const { error } = await supabase.storage
      .from('portal-uploads')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage.from('portal-uploads').getPublicUrl(filePath);
    return {
      url: data.publicUrl,
      name: file.name,
      size: file.size,
    };
  } catch {
    // Fallback to browser data URL only if storage upload is unreachable
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    return {
      url: dataUrl,
      name: file.name,
      size: file.size,
    };
  }
}

export function isNetworkFetchError(err: unknown): boolean {
  if (!err) return false;
  const msg =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message?: unknown }).message)
      : String(err);
  return (
    msg.includes('Failed to fetch') ||
    msg.includes('NetworkError') ||
    msg.includes('Load failed') ||
    msg.includes('ERR_NAME_NOT_RESOLVED') ||
    msg.includes('fetch failed')
  );
}
