const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const SANDBOX_BASE = ['allow-scripts', 'allow-forms'];

export function resolvePreviewBaseUrl(baseUrl: string, page: Location = window.location): string {
  const url = new URL(baseUrl, page.href);
  if (LOOPBACK_HOSTS.has(url.hostname) && !LOOPBACK_HOSTS.has(page.hostname)) {
    url.hostname = page.hostname;
  }
  return url.toString().replace(/\/$/, '');
}

export function previewSandbox(previewUrl: string, page: Location = window.location): string {
  const crossOrigin = new URL(previewUrl, page.href).origin !== page.origin;
  return (crossOrigin ? [...SANDBOX_BASE, 'allow-same-origin'] : SANDBOX_BASE).join(' ');
}
