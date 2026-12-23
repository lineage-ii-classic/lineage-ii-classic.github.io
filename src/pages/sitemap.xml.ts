import type { APIRoute } from 'astro';
import { NAV, withBase } from '../data/site';

// 給 Google 的網站地圖，頁面跟著選單 NAV 走
export const GET: APIRoute = ({ site }) => {
  const urls = NAV.map((item) => `  <url><loc>${new URL(withBase(item.href), site).href}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
