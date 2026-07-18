const MAX_BYTES = 10 * 1024 * 1024

const DISPLAYABLE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
])

export function validateImageFile(file: File): string | null {
  if (!file.type || !DISPLAYABLE_TYPES.has(file.type)) {
    if (file.type === 'image/heic' || file.type === 'image/heif') {
      return 'HEIC photos are not supported in the browser. Export as JPG or PNG first.'
    }
    return 'Please choose a JPG, PNG, WebP, or GIF image.'
  }
  if (file.size > MAX_BYTES) {
    return 'Image must be 10MB or smaller.'
  }
  return null
}

/** Read a local image file into a data URL suitable for <img src> and canvas export. */
export function readImagePreview(file: File): Promise<string> {
  const validationError = validateImageFile(file)
  if (validationError) {
    return Promise.reject(new Error(validationError))
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read image file'))
    }
    reader.onerror = () => reject(new Error('Could not read image file'))
    reader.readAsDataURL(file)
  })
}
