/**
 * Supabase Client Configuration
 * Melke Properties - Real Estate Website
 */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './config.js';

// Create Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// Storage bucket configuration
export const STORAGE_BUCKET = 'property-images';

/**
 * Upload image to Supabase Storage
 * @param {File} file - The file to upload
 * @param {string} folder - Folder path in storage
 * @returns {Promise<{data: object, error: object}>}
 */
export async function uploadImage(file, folder = 'images') {
  const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
  const filePath = `${folder}/${fileName}`;
  
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });
  
  if (error) {
    console.error('Upload error:', error);
    return { data: null, error };
  }
  
  // Get public URL
  const { data: urlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);
  
  return { data: urlData, error: null };
}

/**
 * Delete image from Supabase Storage
 * @param {string} imageUrl - Full URL or path to the image
 * @returns {Promise<{error: object}>}
 */
export async function deleteImage(imageUrl) {
  if (!imageUrl) return { error: null };
  
  // Extract path from URL if full URL provided
  let path = imageUrl;
  if (imageUrl.includes('supabase')) {
    const parts = imageUrl.split('/storage/v1/object/public/');
    if (parts.length > 1) {
      const objectPath = parts[1].split('?')[0];
      const bucketPrefix = `${STORAGE_BUCKET}/`;
      path = objectPath.startsWith(bucketPrefix)
        ? objectPath.slice(bucketPrefix.length)
        : objectPath;
    }
  }
  
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([path]);
  
  return { error };
}

/**
 * Get public URL for an image
 * @param {string} path - Path in storage
 * @returns {string}
 */
export function getImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  
  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path);
  
  return data?.publicUrl || '';
}

/**
 * Fetch company settings
 * @returns {Promise<object>}
 */
export async function getCompanySettings() {
  const { data, error } = await supabase
    .from('company_settings')
    .select('key, value');
  
  if (error) {
    console.error('Error fetching settings:', error);
    return {};
  }
  
  // Convert array to object
  const settings = {};
  data?.forEach(item => {
    settings[item.key] = item.value;
  });
  
  return settings;
}

/**
 * Update company setting
 * @param {string} key - Setting key
 * @param {string} value - Setting value
 * @returns {Promise<object>}
 */
export async function updateSetting(key, value) {
  const { data, error } = await supabase
    .from('company_settings')
    .upsert({ key, value, updated_at: new Date().toISOString() })
    .select();
  
  return { data, error };
}

export default supabase;
