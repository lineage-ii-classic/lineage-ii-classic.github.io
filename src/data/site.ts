export const SITE = {
  name: '懷舊天堂2芙蕾雅AI服',
  short: '芙蕾雅AI服',
  latin: 'FREYA · AI SERVER',
  tagline: 'High Five 懷舊版本・兩千位 AI 冒險者與你同行',
  description:
    '懷舊天堂2芙蕾雅AI服 — 天堂II High Five 懷舊伺服器。兩千位 AI 冒險者練功、組隊、建盟、擺攤，AI 拍賣行、芙蕾雅副本、世界首領縮短重生。',
  // 空字串的按鈕會顯示為「即將公開」
  discord: 'https://discord.gg/c53nzcQMEC',
  facebook: '',
  download: 'https://drive.google.com/file/d/1lqLNa-exa3VL8HWZh9qXxKX1uR7xOuU9/view?usp=sharing',
};

export const NAV = [
  { href: '/', label: '首頁' },
  { href: '/events', label: '最新活動' },
  { href: '/features', label: '特色系統' },
  { href: '/guide', label: '加入教學' },
  { href: '/wiki', label: '攻略百科' },
  { href: '/sponsor', label: '遊戲畫面' },
  { href: '/contact', label: '聯絡我們' },
];

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^https?:\/\//.test(path)) return path;
  const p = path === '/' ? '' : path;
  return `${base}${p}` || '/';
}
