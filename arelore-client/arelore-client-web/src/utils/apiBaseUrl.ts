/**
 * 解析 API 根地址。
 * HTTPS 页面禁止请求 http://（浏览器 Mixed Content 会直接拦掉），
 * 此时改走同域 https://当前域名/api（由 Nginx 反代到 user 服务）。
 */
export function resolveApiBaseUrl(configured?: string): string {
  const raw = String(
    configured != null ? configured : process.env.REACT_APP_API_BASE_URL || ''
  ).replace(/\/$/, '');

  if (typeof window === 'undefined' || !raw) {
    return raw;
  }

  if (window.location.protocol === 'https:' && /^http:\/\//i.test(raw)) {
    // 生产页已是 HTTPS：不要再用 :8081 的明文 HTTP
    return `${window.location.origin}/api`;
  }

  return raw;
}
