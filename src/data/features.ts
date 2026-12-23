export interface Feature {
  /** Icon.astro 裡的圖示名稱 */
  icon: 'users' | 'scales' | 'crown' | 'snow' | 'sword' | 'shield';
  /** 卡片上方的原畫 */
  image: string;
  title: string;
  latin: string;
  body: string;
  points: string[];
}

export const FEATURES: Feature[] = [
  {
    icon: 'users',
    image: '/assets/art/card-world.webp',
    title: '兩千位 AI 冒險者',
    latin: 'LIVING WORLD',
    body: '全服常駐兩千位 AI 角色，會自己練功、組隊、建立血盟、擺攤交易。深夜上線也不會只剩你一個人。',
    points: ['AI 自建血盟，也會加入玩家血盟', 'AI 擺攤，市場長期有貨', 'AI 組隊練功、參與活動'],
  },
  {
    icon: 'scales',
    image: '/assets/art/card-auction.webp',
    title: 'AI 拍賣行',
    latin: 'AUCTION HOUSE',
    body: '社群看板內建拍賣所，AI 會依市價自動上架裝備與材料，玩家也能自行掛單買賣。',
    points: ['論壇介面直接操作', '真人自填價格不受 AI 影響', '常態流通的材料與裝備'],
  },
  {
    icon: 'crown',
    image: '/assets/art/card-level.webp',
    title: '等級上限 89',
    latin: 'LEVEL 89',
    body: '主職業開放到 89 級，新增 86 等以上專屬獵場；副職業上限 85。',
    points: ['主職業 89 級', '副職業 85 級', '86 等新獵場'],
  },
  {
    icon: 'snow',
    image: '/assets/art/card-freya.webp',
    title: '芙蕾雅副本',
    latin: 'FREYA INSTANCE',
    body: '冰之女王芙蕾雅副本開放一般與極限兩種難度，9 至 27 人挑戰。',
    points: ['一般 / 極限兩種模式', '9–27 人團隊', '進場冷卻兩種模式共用'],
  },
  {
    icon: 'sword',
    image: '/assets/art/card-boss.webp',
    title: '世界首領縮短重生',
    latin: 'WORLD BOSS',
    body: '五大首領重生時間大幅縮短，固定時刻不再隨機，打王更好排時間。',
    points: ['巴拉卡斯 3 天', '安塔瑞斯 2 天', '巴溫・核心・奧爾芬 48 小時'],
  },
  {
    icon: 'shield',
    image: '/assets/art/card-hero.webp',
    title: '最後英雄',
    latin: 'LAST HERO',
    body: 'PvP 生存活動。真人參加即贈幸運貨幣，每擊殺一人再得一枚，存活到最後加贈 200 枚。',
    points: ['參加獎 ×10', '每擊殺 ×1', '最後存活 ×200'],
  },
];
