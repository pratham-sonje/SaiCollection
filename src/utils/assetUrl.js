/**
 * Resolves public assets cleanly across local dev (/) and GitHub Pages (/repo-name/).
 */
export function assetUrl(relativePath) {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}
