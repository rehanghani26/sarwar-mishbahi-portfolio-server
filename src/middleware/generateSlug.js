export const generateSlug = (title) => {
  if (!title) return '';

  return title
    .toLowerCase()
    .trim()
    // Urdu, Arabic, English letters aur numbers allow
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    // Multiple spaces, underscores, dashes ko single dash me convert
    .replace(/[\s_-]+/g, '-')
    // Start/end ke dashes remove
    .replace(/^-+|-+$/g, '');
};