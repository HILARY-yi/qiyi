const basePath = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
const configuredApiBase = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

/** Resolve a public asset while preserving Vite's base path (e.g. GitHub Pages /qiyi/). */
export function assetUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${basePath}/${clean}`;
}

/** Resolve an API route. GitHub Pages builds point this at the serverless API origin. */
export function apiUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return configuredApiBase ? `${configuredApiBase}${clean}` : clean;
}
