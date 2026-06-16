/** 应用根路径 (GitHub Pages 为 /wordremember, 本地为空) */
export function getBasePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH ?? '';
}

/** 拼出带 basePath 的路径 */
export function appPath(path: string): string {
  const base = getBasePath();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

/** 可靠跳转 — 兼容 GitHub Pages 静态部署 */
export function goTo(path: string): void {
  if (typeof window === 'undefined') return;
  let url = appPath(path);
  if (!url.endsWith('/')) url += '/';
  window.location.assign(url);
}