import * as ImagePicker from 'expo-image-picker';
import { DisasterMediaItem } from '../types';
import { getSupabaseClient } from './supabase';

export async function pickMediaFromLibrary(): Promise<DisasterMediaItem[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Photo library permission is required to attach media.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images', 'videos'],
    allowsMultipleSelection: true,
    quality: 0.75,
    selectionLimit: 4,
  });

  if (result.canceled || !result.assets) return [];

  return result.assets.map((asset) => ({
    uri: asset.uri,
    type: asset.type === 'video' ? 'video' : 'image',
    name: asset.fileName || undefined,
  }));
}

export async function capturePhotoWithCamera(): Promise<DisasterMediaItem | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Camera permission is required to take a disaster photo.');
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images', 'videos'],
    quality: 0.75,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    type: asset.type === 'video' ? 'video' : 'image',
    name: asset.fileName || undefined,
  };
}

/**
 * Uploads media to Supabase Storage when configured; otherwise returns local URIs for Demo Mode.
 */
export async function uploadDisasterMedia(
  items: DisasterMediaItem[],
  userId: string
): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return items.map((i) => i.uri);
  }

  const uploadedUrls: string[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const ext = item.type === 'video' ? 'mp4' : 'jpg';
    const path = `${userId}/${Date.now()}-${i}.${ext}`;
    const response = await fetch(item.uri);
    const arrayBuffer = await response.arrayBuffer();

    const { error } = await supabase.storage
      .from('disaster-media')
      .upload(path, arrayBuffer, {
        contentType: item.type === 'video' ? 'video/mp4' : 'image/jpeg',
        upsert: false,
      });

    if (error) {
      throw new Error(`Media upload failed: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from('disaster-media')
      .getPublicUrl(path);
    uploadedUrls.push(publicUrlData.publicUrl);
  }

  return uploadedUrls;
}
