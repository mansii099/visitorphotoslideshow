
export const MAX_FILE_BYTES = 8 * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = 8;

export const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
];

export function validatePhoto(file) {
  if (!ALLOWED_TYPES.includes(file.type))
    return 'Use a JPG, PNG, or WebP image.';

  if (file.size > MAX_FILE_BYTES)
    return 'Each photo must be 8 MB or smaller.';

  if (file.size === 0)
    return 'This file is empty.';

  return null;
}

export function validateUpload(name, files, consent) {
  if (!name.trim())
    return 'Please enter your name.';

  if (!files.length)
    return 'Choose at least one photo.';

  if (files.length > MAX_FILES_PER_UPLOAD)
    return `Choose no more than ${MAX_FILES_PER_UPLOAD} photos at once.`;

  if (!consent)
    return 'Please provide consent before displaying your photos.';

  for (const file of files) {
    const error = validatePhoto(file);
    if (error) return `${file.name}: ${error}`;
  }

  return null;
}
