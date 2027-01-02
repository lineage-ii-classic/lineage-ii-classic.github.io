export const SITE = {
  name: '懷舊天堂2芙蕾雅AI服',
  short: '芙蕾雅AI服',
  latin: 'FREYA · AI SERVER',
  tagline: 'High Five 懷舊版本・兩千位 AI 冒險者與你同行',
  description:
    '懷舊天堂2芙蕾雅AI服 — 天堂2（天堂II）High Five 懷舊伺服器。兩千位 AI 冒險者練功、組隊、建盟、擺攤，AI 拍賣行、芙蕾雅副本、世界首領縮短重生。',
  // 空字串的按鈕會顯示為「即將公開」
  discord: 'https://discord.gg/c53nzcQMEC',
  facebook: '',
  // Google Search Console「HTML 標記」驗證碼（content 裡那串）；空字串就不輸出
  googleVerify: '',
  download: 'https://drive.google.com/file/d/1mF75hdhrX4rb9B4bEuOX-dJPF3373OwJ/view?usp=sharing',
  // 完整客戶端的備用下載（雲端副本，檔名要跟原檔一樣）；空字串就不顯示按鈕和說明
  downloadMirror: 'https://drive.google.com/file/d/1-UzV6sku18rUztdqXwBk_pA0D52D8Rg6/view?usp=sharing',
  // 給 12/21 完整客戶端用的更新檔（GitHub Releases 標籤 client）
  update: 'https://github.com/lineage-ii-classic/lineage-ii-classic.github.io/releases/download/client/L2_update_20261228.zip',
  // 快取大小三選一，只有 system_R/l2.ini；後面接 256.zip、512.zip、1024.zip
  cache: 'https://github.com/lineage-ii-classic/lineage-ii-classic.github.io/releases/download/client/L2_cache_',
};

export const NAV = [
  { href: '/', label: '首頁' },
  { href: '/events', label: '最新活動' },
  { href: '/features', label: '特色系統' },
  { href: '/guide', label: '加入教學' },
  { href: '/wiki', label: '領地勢力' },
  { href: '/sponsor', label: '遊戲畫面' },
  { href: '/videos', label: '天堂II動畫' },
];

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^https?:\/\//.test(path)) return path;
  const p = path === '/' ? '' : path;
  // 頁面網址結尾補斜線，跟 GitHub Pages 實際網址一致，不用再轉址
  const [, page, tail] = p.match(/^([^?#]*)(.*)$/)!;
  const slash = page && !page.endsWith('/') && !/\.[a-z0-9]+$/i.test(page) ? '/' : '';
  return `${base}${page}${slash}${tail}` || '/';
}
