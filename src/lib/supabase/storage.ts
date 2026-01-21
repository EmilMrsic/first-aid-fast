import { createClient } from './client';

// Storage bucket name for kit images
const KIT_IMAGES_BUCKET = 'kit-images';

/**
 * Upload a kit image to Supabase Storage
 * @param file - The image file to upload
 * @param userId - The user's ID for organizing files
 * @returns The storage path of the uploaded file, or null if upload failed
 */
export async function uploadKitImage(
  file: File,
  userId: string
): Promise<{ path: string; error: Error | null }> {
  const supabase = createClient();

  // Generate a unique file name
  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 10);
  const fileName = `${timestamp}-${randomId}.${fileExt}`;

  // Organize files by user ID and date
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const filePath = `${userId}/${year}/${month}/${fileName}`;

  try {
    const { data, error } = await supabase.storage
      .from(KIT_IMAGES_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Storage upload error:', error);
      return { path: '', error: new Error(error.message) };
    }

    return { path: data.path, error: null };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Upload failed');
    console.error('Storage upload exception:', error);
    return { path: '', error };
  }
}

/**
 * Upload a kit image from a base64 data URL
 * @param dataUrl - The base64 encoded image data URL
 * @param userId - The user's ID for organizing files
 * @returns The storage path of the uploaded file, or null if upload failed
 */
export async function uploadKitImageFromDataUrl(
  dataUrl: string,
  userId: string
): Promise<{ path: string; error: Error | null }> {
  try {
    // Convert data URL to blob
    const response = await fetch(dataUrl);
    const blob = await response.blob();

    // Determine file extension from mime type
    const mimeType = blob.type || 'image/jpeg';
    const extension = mimeType.split('/')[1] || 'jpg';

    // Create a File object from the blob
    const file = new File([blob], `capture.${extension}`, { type: mimeType });

    return uploadKitImage(file, userId);
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Failed to process image');
    console.error('Data URL processing error:', error);
    return { path: '', error };
  }
}

/**
 * Get a public URL for a kit image
 * @param path - The storage path of the image
 * @returns The public URL of the image
 */
export function getKitImageUrl(path: string): string {
  if (!path) return '';

  const supabase = createClient();

  const { data } = supabase.storage
    .from(KIT_IMAGES_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

/**
 * Get a signed URL for a kit image (for private buckets)
 * @param path - The storage path of the image
 * @param expiresIn - Number of seconds until the URL expires (default: 1 hour)
 * @returns The signed URL of the image, or null if generation failed
 */
export async function getKitImageSignedUrl(
  path: string,
  expiresIn: number = 3600
): Promise<{ url: string; error: Error | null }> {
  if (!path) {
    return { url: '', error: new Error('No path provided') };
  }

  const supabase = createClient();

  try {
    const { data, error } = await supabase.storage
      .from(KIT_IMAGES_BUCKET)
      .createSignedUrl(path, expiresIn);

    if (error) {
      console.error('Signed URL error:', error);
      return { url: '', error: new Error(error.message) };
    }

    return { url: data.signedUrl, error: null };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Failed to create signed URL');
    console.error('Signed URL exception:', error);
    return { url: '', error };
  }
}

/**
 * Delete a kit image from storage
 * @param path - The storage path of the image to delete
 * @returns Success status and any error
 */
export async function deleteKitImage(
  path: string
): Promise<{ success: boolean; error: Error | null }> {
  if (!path) {
    return { success: false, error: new Error('No path provided') };
  }

  const supabase = createClient();

  try {
    const { error } = await supabase.storage
      .from(KIT_IMAGES_BUCKET)
      .remove([path]);

    if (error) {
      console.error('Storage delete error:', error);
      return { success: false, error: new Error(error.message) };
    }

    return { success: true, error: null };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Delete failed');
    console.error('Storage delete exception:', error);
    return { success: false, error };
  }
}

/**
 * List all kit images for a user
 * @param userId - The user's ID
 * @param options - Listing options (limit, offset)
 * @returns Array of file objects or empty array if error
 */
export async function listUserKitImages(
  userId: string,
  options: { limit?: number; offset?: number } = {}
): Promise<{
  files: Array<{ name: string; path: string; createdAt: string }>;
  error: Error | null;
}> {
  const supabase = createClient();
  const { limit = 100, offset = 0 } = options;

  try {
    const { data, error } = await supabase.storage
      .from(KIT_IMAGES_BUCKET)
      .list(userId, {
        limit,
        offset,
        sortBy: { column: 'created_at', order: 'desc' },
      });

    if (error) {
      console.error('Storage list error:', error);
      return { files: [], error: new Error(error.message) };
    }

    // Filter out folder entries and map to useful format
    const files = (data || [])
      .filter((item) => item.id !== null) // Filter folders
      .map((item) => ({
        name: item.name,
        path: `${userId}/${item.name}`,
        createdAt: item.created_at,
      }));

    return { files, error: null };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Failed to list images');
    console.error('Storage list exception:', error);
    return { files: [], error };
  }
}

/**
 * Check if a kit image exists
 * @param path - The storage path to check
 * @returns Whether the file exists
 */
export async function kitImageExists(path: string): Promise<boolean> {
  if (!path) return false;

  const supabase = createClient();

  try {
    // Try to get file metadata
    const pathParts = path.split('/');
    const fileName = pathParts.pop() || '';
    const folder = pathParts.join('/');

    const { data } = await supabase.storage.from(KIT_IMAGES_BUCKET).list(folder, {
      search: fileName,
    });

    return data?.some((file) => file.name === fileName) || false;
  } catch {
    return false;
  }
}
