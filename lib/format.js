export const safeUrl = (u) => {
  u = String(u || '').trim();
  if (!u) return '#';
  if (/^(https?:|mailto:|tel:|\/|#|\.\/|\.\.\/)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '#';
  return u;
};
export const colorOk = (c, d) => (/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(String(c || '').trim()) ? String(c).trim() : d);
export const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));
export const fmtPrice = (n) => {
  n = num(n); if (n === null) return '';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e4) return '$' + Math.round(n / 1e3) + 'K';
  return '$' + n.toLocaleString('en-US');
};
export const fmtNum = (n) => (num(n) === null ? '' : Number(n).toLocaleString('en-US'));
export const plural = (n, one, many) => `${fmtNum(n)} ${Number(n) === 1 ? one : many}`;
export const newTab = (nt) => (nt ? { target: '_blank', rel: 'noopener' } : {});
