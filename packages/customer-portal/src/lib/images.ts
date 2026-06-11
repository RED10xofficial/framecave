/** Image optimization helpers for Next.js */

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image'
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'File size must be under 10MB'
  }
  return null
}

export function getR2ImageUrl(key: string): string {
  const bucket = process.env.R2_BUCKET_NAME || 'framecave-uploads'
  return `https://${bucket}.r2.cloudflarestorage.com/${key}`
}
