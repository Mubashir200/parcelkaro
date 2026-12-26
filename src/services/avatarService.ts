import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/constants/storage';
import { supabase } from '@/lib/supabase';
import { formatAuthError } from '@/utils/validation';

export const AVATAR_BUCKET = 'avatars';
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

export interface AvatarOperationResult {
  ok: boolean;
  uri?: string | null;
  storagePath?: string | null;
  error?: string;
}

export async function loadDemoAvatarUri(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.demoAvatarUri);
  } catch {
    return null;
  }
}

export async function saveDemoAvatarUri(uri: string): Promise<AvatarOperationResult> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.demoAvatarUri, uri);
    return { ok: true, uri };
  } catch {
    return { ok: false, error: 'Could not save your profile photo locally.' };
  }
}

export async function removeDemoAvatarUri(): Promise<AvatarOperationResult> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.demoAvatarUri);
    return { ok: true, uri: null };
  } catch {
    return { ok: false, error: 'Could not remove your local profile photo.' };
  }
}

function getFileExtension(uri: string): string {
  const clean = uri.split('?')[0] ?? '';
  const ext = clean.split('.').pop()?.toLowerCase() ?? 'jpg';
  if (ext === 'png' || ext === 'webp' || ext === 'jpeg' || ext === 'jpg') {
    return ext === 'jpeg' ? 'jpg' : ext;
  }
  return 'jpg';
}

function getMimeType(ext: string): string {
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

export async function uploadLiveAvatar(
  userId: string,
  localUri: string,
): Promise<AvatarOperationResult> {
  if (!supabase) {
    return {
      ok: false,
      error: 'Live Supabase Storage is not configured. Check your connection and .env setup.',
    };
  }

  try {
    const response = await fetch(localUri);
    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_AVATAR_BYTES) {
      return {
        ok: false,
        error: 'Profile photo is too large (max 5 MB). Please choose a smaller image.',
      };
    }

    const ext = getFileExtension(localUri);
    const contentType = getMimeType(ext);
    const storagePath = `${userId}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(storagePath, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      const msg = uploadError.message.toLowerCase();
      if (msg.includes('bucket') && msg.includes('not found')) {
        return {
          ok: false,
          error:
            'The private "avatars" Storage bucket is not created yet. Apply the proposed SQL migration 0003 after review.',
        };
      }
      return { ok: false, error: formatAuthError(uploadError.message) };
    }

    const { data: signedData } = await supabase.storage
      .from(AVATAR_BUCKET)
      .createSignedUrl(storagePath, 3600);

    return {
      ok: true,
      storagePath,
      uri: signedData?.signedUrl ?? localUri,
    };
  } catch {
    return {
      ok: false,
      error: 'Your profile photo could not be uploaded. Check your internet connection and retry.',
    };
  }
}

export async function resolveLiveAvatarSignedUrl(
  storagePath: string | null | undefined,
): Promise<string | null> {
  if (!supabase || !storagePath) return null;
  try {
    const { data, error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .createSignedUrl(storagePath, 3600);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}

export async function removeLiveAvatar(
  storagePath: string | null | undefined,
): Promise<AvatarOperationResult> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  if (!storagePath) return { ok: true, uri: null, storagePath: null };

  try {
    const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([storagePath]);
    if (error) {
      return { ok: false, error: formatAuthError(error.message) };
    }
    return { ok: true, uri: null, storagePath: null };
  } catch {
    return { ok: false, error: 'Could not remove your profile photo right now.' };
  }
}
