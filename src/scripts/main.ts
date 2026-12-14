import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

// ── 平滑捲動 ──
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1 });
  const raf = (t: number) => {
    lenis?.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

// ── 標頭底色與捲動進度 ──
const header = document.querySelector<HTMLElement>('[data-site-header]');
const progress = document.querySelector<HTMLElement>('[data-scroll-progress]');
const onScroll = () => {
  const y = window.scrollY;
  header?.setAttribute('data-scrolled', String(y > 24));
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  }
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── 手機選單 ──
const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const menu = document.querySelector<HTMLElement>('[data-nav-menu]');
if (toggle && menu) {
  const setOpen = (open: boolean) => {
    menu.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('overflow-hidden', open);
    open ? lenis?.stop() : lenis?.start();
  };
  toggle.addEventListener('click', () => setOpen(menu.dataset.open !== 'true'));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
}

// ── 捲入淡入 ──
const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (reduced || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  revealEls.forEach((el) => io.observe(el));
}

// ── 冰面卡片打光 ──
if (finePointer && !reduced) {
  document.querySelectorAll<HTMLElement>('.ice-card').forEach((card) => {
    card.addEventListener(
      'pointermove',
      (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
      },
      { passive: true },
    );
  });
}

// ── 飄雪 ──
const canvas = document.querySelector<HTMLCanvasElement>('[data-snow]');
const ctx = canvas?.getContext('2d');
if (canvas && ctx && !reduced) {
  type Flake = { x: number; y: number; r: number; vy: number; vx: number; a: number; p: number };
  let w = 0;
  let h = 0;
  let flakes: Flake[] = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const make = (top = false): Flake => ({
    x: Math.random() * w,
    y: top ? -10 : Math.random() * h,
    r: 0.6 + Math.random() * 1.8,
    vy: 0.25 + Math.random() * 0.6,
    vx: -0.2 + Math.random() * 0.4,
    a: 0.25 + Math.random() * 0.5,
    p: Math.random() * Math.PI * 2,
  });
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, (w * h) / 14000));
    flakes = Array.from({ length: count }, () => make());
  };
  resize();
  window.addEventListener('resize', resize);

  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(tick);
  });
  function tick() {
    if (!running) return;
    ctx!.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.p += 0.01;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.p) * 0.25;
      if (f.y > h + 10 || f.x < -10 || f.x > w + 10) Object.assign(f, make(true));
      ctx!.beginPath();
      ctx!.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(227,242,255,${f.a})`;
      ctx!.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ── 即時資料 status.json ──
interface RankRow {
  name: string;
  value: string | number;
  sub?: string;
}
interface CastleRow {
  name: string;
  clan: string;
  ally?: string;
}
interface Status {
  updated: string | null;
  server: 'online' | 'offline' | null;
  online: number | null;
  bosses: { name: string; alive: boolean | null }[];
  ranks: Record<string, RankRow[]>;
  castles?: CastleRow[];
}

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel);
const setText = (key: string, text: string) => {
  const el = $(`[data-stat="${key}"]`);
  if (el) el.textContent = text;
};

function countUp(el: HTMLElement, to: number) {
  if (reduced) {
    el.textContent = to.toLocaleString('en-US');
    return;
  }
  const start = performance.now();
  const dur = 1400;
  const step = (now: number) => {
    const u = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(to * (1 - Math.pow(1 - u, 4))).toLocaleString('en-US');
    if (u < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderBosses(list: Status['bosses']) {
  const ul = $('[data-boss-list]');
  if (!ul) return;
  ul.replaceChildren(
    ...list.map((b) => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between py-4';
      const name = document.createElement('span');
      name.className = 'font-display text-lg tracking-[0.1em] text-frost-100';
      name.textContent = b.name;
      const tag = document.createElement('span');
      const state = b.alive === true ? ['存活', 'border-frost-400/50 text-frost-300'] : b.alive === false ? ['已擊殺', 'border-silver-500/40 text-silver-500'] : ['—', 'border-silver-600/40 text-silver-600'];
      tag.className = `rounded-full border px-3 py-0.5 text-xs tracking-[0.18em] ${state[1]}`;
      tag.textContent = state[0];
      li.append(name, tag);
      return li;
    }),
  );
}

let ranks: Status['ranks'] = {};
function renderRank(key: string) {
  const ol = $('[data-rank-list]');
  if (!ol) return;
  const rows = ranks[key] ?? [];
  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'py-4 text-sm text-silver-500';
    li.textContent = '資料尚未接上';
    ol.replaceChildren(li);
    return;
  }
  ol.replaceChildren(
    ...rows.slice(0, 10).map((r, i) => {
      const li = document.createElement('li');
      li.className = 'grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-3';
      const no = document.createElement('span');
      no.className = `font-latin text-sm tabular-nums ${i < 3 ? 'text-gold-300' : 'text-silver-500'}`;
      no.textContent = String(i + 1).padStart(2, '0');
      const name = document.createElement('span');
      name.className = 'truncate text-frost-100';
      name.textContent = r.name;
      if (r.sub) {
        const sub = document.createElement('span');
        sub.className = 'ml-2 text-xs text-silver-500';
        sub.textContent = r.sub;
        name.append(sub);
      }
      const val = document.createElement('span');
      val.className = 'font-latin tabular-nums text-silver-300';
      val.textContent = typeof r.value === 'number' ? r.value.toLocaleString('en-US') : r.value;
      li.append(no, name, val);
      return li;
    }),
  );
}

const tabs = document.querySelectorAll<HTMLButtonElement>('[data-rank-tab]');
tabs.forEach((btn) =>
  btn.addEventListener('click', () => {
    tabs.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    renderRank(btn.dataset.rankTab!);
  }),
);

const ADEN_SIDE = '亞丁聯軍';
const RUNE_SIDE = '魯因聯軍';
const ALLIANCE_COLOR: Record<string, string> = {
  [ADEN_SIDE]: '#7eb6f2',
  [RUNE_SIDE]: '#ef8080',
};
const MIX_FILL = 'url(#alliance-mix)';
const MIX_SWATCH = 'repeating-linear-gradient(135deg, #ef8080 0 4px, #7eb6f2 4px 8px)';
const FACTION_COLORS = ['#f6e27a', '#8fd0c4', '#b7d39a', '#d7b3e8', '#f4c7a4', '#f7b27a', '#c9b7f0'];
const VACANT_FILL = '#e4d0a4';
const TOUCHES: Record<string, string[]> = {
  古魯丁城: ['狄恩城', '魯因城'],
  狄恩城: ['古魯丁城', '魯因城', '歐瑞城', '奇岩城'],
  奇岩城: ['狄恩城', '歐瑞城', '亞丁城', '海因斯城'],
  歐瑞城: ['修加特城', '魯因城', '高達德城', '狄恩城', '奇岩城'],
  亞丁城: ['高達德城', '奇岩城', '海因斯城'],
  海因斯城: ['奇岩城', '亞丁城'],
  高達德城: ['修加特城', '歐瑞城', '亞丁城'],
  魯因城: ['修加特城', '歐瑞城', '古魯丁城', '狄恩城'],
  修加特城: ['魯因城', '歐瑞城', '高達德城'],
};

function rosterClans(side: string) {
  const ul = document.querySelector<HTMLElement>(`[data-roster="${side}"]`);
  if (!ul) return [];
  return [...ul.querySelectorAll('li')]
    .filter((li) => !li.hasAttribute('data-lord'))
    .map((li) => (li.textContent || '').trim())
    .filter(Boolean);
}

function allianceOf(row: CastleRow | undefined) {
  if (!row) return '';
  const clan = row.clan?.trim() ?? '';
  if (!clan || clan === '無主') return '';
  if (row.name === '亞丁城') return ADEN_SIDE;
  if (row.name === '魯因城') return RUNE_SIDE;
  if (rosterClans(ADEN_SIDE).includes(clan)) return ADEN_SIDE;
  if (rosterClans(RUNE_SIDE).includes(clan)) return RUNE_SIDE;
  return '';
}

function factionKey(row: CastleRow | undefined) {
  if (!row) return '';
  const alliance = allianceOf(row);
  if (alliance) return alliance;
  const clan = row.clan?.trim() ?? '';
  if (!clan || clan === '無主') return '';
  return clan;
}

function capitalsShareAlly(list: CastleRow[]) {
  const aden = list.find((row) => row.name === '亞丁城');
  const rune = list.find((row) => row.name === '魯因城');
  const adenAlly = aden?.ally?.trim() ?? '';
  const runeAlly = rune?.ally?.trim() ?? '';
  const adenClan = aden?.clan?.trim() ?? '';
  const runeClan = rune?.clan?.trim() ?? '';
  if (!adenAlly || !runeAlly || adenAlly !== runeAlly) return '';
  if (!adenClan || adenClan === '無主' || !runeClan || runeClan === '無主') return '';
  return adenAlly;
}

function syncRoster(side: string, castleName: string, list: CastleRow[]) {
  const ul = document.querySelector<HTMLElement>(`[data-roster="${side}"]`);
  if (!ul) return;
  ul.querySelectorAll('[data-lord]').forEach((el) => el.remove());
  const row = list.find((item) => item.name === castleName);
  const clan = row?.clan?.trim() ?? '';
  if (!clan || clan === '無主') return;
  const names = [...ul.querySelectorAll('li')].map((li) => (li.textContent || '').trim());
  if (names.includes(clan)) return;
  const li = document.createElement('li');
  li.dataset.lord = castleName;
  li.className = 'rounded-sm border border-frost-100/15 bg-night-950/70 px-3 py-3 text-center tracking-[0.08em] text-frost-50';
  li.textContent = clan;
  ul.append(li);
}

function assignFactionColors(list: CastleRow[]) {
  const colors = new Map<string, string>();
  const castleFaction = new Map<string, string>();
  for (const row of list) {
    const key = factionKey(row);
    if (key) castleFaction.set(row.name, key);
  }
  const used = new Set<string>();
  for (const row of list) {
    const key = factionKey(row);
    if (!key || colors.has(key)) continue;
    const banned = new Set<string>();
    for (const [castle, faction] of castleFaction) {
      if (faction !== key) continue;
      for (const other of TOUCHES[castle] ?? []) {
        const otherKey = castleFaction.get(other);
        const otherColor = otherKey ? colors.get(otherKey) : undefined;
        if (otherColor) banned.add(otherColor);
      }
    }
    if (ALLIANCE_COLOR[key]) {
      const fill = capitalsShareAlly(list) ? MIX_FILL : ALLIANCE_COLOR[key];
      colors.set(key, fill);
      used.add(fill);
      continue;
    }
    const chosen =
      FACTION_COLORS.find((color) => !banned.has(color) && !used.has(color)) ??
      FACTION_COLORS.find((color) => !banned.has(color)) ??
      FACTION_COLORS[used.size % FACTION_COLORS.length]!;
    colors.set(key, chosen);
    used.add(chosen);
  }
  return colors;
}

function renderMap(list: CastleRow[] | undefined) {
  const root = $('[data-world-map]');
  if (!root) return;
  const legend = document.querySelector<HTMLElement>('[data-map-legend]');
  const rows = list ?? [];
  syncRoster(ADEN_SIDE, '亞丁城', rows);
  syncRoster(RUNE_SIDE, '魯因城', rows);
  const byName = new Map(rows.map((row) => [row.name, row]));
  const sharedAlly = capitalsShareAlly(rows);
  const colors = assignFactionColors(rows);
  root.querySelectorAll<SVGPathElement>('[data-territory]').forEach((path) => {
    const row = byName.get(path.dataset.territory ?? '');
    const key = factionKey(row);
    path.setAttribute('fill', key ? colors.get(key)! : VACANT_FILL);
    const alliance = allianceOf(row);
    const parts = [row?.name, row?.clan?.trim() || '無主', sharedAlly && alliance ? '紅藍相間' : alliance || row?.ally?.trim()].filter(Boolean);
    path.setAttribute('aria-label', row ? parts.join('，') : '尚未接上');
  });
  root.querySelectorAll<HTMLElement>('[data-map-label]').forEach((el) => {
    const clanEl = el.querySelector('[data-clan]');
    if (!clanEl) return;
    const row = byName.get(el.dataset.mapLabel ?? '');
    clanEl.textContent = !list?.length ? '尚未接上' : row?.clan?.trim() || '無主';
  });
  if (!legend) return;
  legend.replaceChildren();
  if (!list?.length) {
    const li = document.createElement('li');
    li.className = 'text-sm text-silver-500';
    li.textContent = '尚未接上';
    legend.append(li);
    return;
  }
  const shared = sharedAlly;
  const buckets: string[] = [];
  if (!shared) {
    for (const side of [ADEN_SIDE, RUNE_SIDE]) {
      if (list.some((row) => factionKey(row) === side)) buckets.push(side);
    }
  }
  for (const row of list) {
    const key = factionKey(row) || '無主';
    if (shared && (key === ADEN_SIDE || key === RUNE_SIDE)) continue;
    if (!buckets.includes(key)) buckets.push(key);
  }
  const paintLegend = (label: string, fill: string, castles: string[], stripe: boolean) => {
    const li = document.createElement('li');
    li.className = 'flex items-center gap-2 rounded-sm border border-[#5c4632]/25 bg-[#f6ead2]/90 px-3 py-2 text-[#2a2116]';
    const swatch = document.createElement('span');
    swatch.className = 'h-3.5 w-3.5 shrink-0 rounded-[2px] border border-[#5c4632]/40';
    swatch.style.background = stripe ? MIX_SWATCH : fill;
    const name = document.createElement('span');
    name.className = 'font-display tracking-[0.08em]';
    name.textContent = label;
    const where = document.createElement('span');
    where.className = 'text-xs tracking-normal text-[#5c4632]';
    where.textContent = castles.join('、');
    li.append(swatch, name, where);
    legend.append(li);
  };
  if (shared) {
    const castles = list.filter((row) => factionKey(row) === ADEN_SIDE || factionKey(row) === RUNE_SIDE).map((row) => row.name);
    if (castles.length) paintLegend(`亞丁聯軍、魯因聯軍（${shared}）`, MIX_FILL, castles, true);
  }
  for (const bucket of buckets) {
    const row = list.find((item) => (factionKey(item) || '無主') === bucket);
    const key = row ? factionKey(row) : '';
    const castles = list.filter((item) => (factionKey(item) || '無主') === bucket).map((item) => item.name);
    paintLegend(bucket, key ? colors.get(key)! : VACANT_FILL, castles, false);
  }
}

function renderCastles(list: CastleRow[] | undefined) {
  const ul = $('[data-castle-list]');
  if (!ul) return;
  if (!list?.length) {
    const li = document.createElement('li');
    li.className = 'py-4 text-sm text-silver-500';
    li.textContent = '城堡資料尚未接上';
    ul.replaceChildren(li);
    return;
  }
  ul.replaceChildren(
    ...list.map((c) => {
      const li = document.createElement('li');
      li.className = 'grid grid-cols-[7.5rem_1fr] items-baseline gap-3 border-b border-frost-100/10 py-3';
      const castle = document.createElement('span');
      castle.className = 'font-display text-lg tracking-[0.12em] text-frost-50';
      castle.textContent = c.name;
      const clan = document.createElement('span');
      clan.className = 'tracking-[0.08em] text-gold-300';
      clan.textContent = c.clan || '無主';
      if (c.ally) {
        const ally = document.createElement('span');
        ally.className = 'ml-2 text-xs tracking-normal text-silver-500';
        ally.textContent = c.ally;
        clan.append(ally);
      }
      li.append(castle, clan);
      return li;
    }),
  );
}

async function loadStatus() {
  if (!$('[data-stat="online"]') && !$('[data-boss-list]') && !$('[data-castle-list]') && !$('[data-world-map]')) return;
  const base = (document.body.dataset.base || '/').replace(/\/?$/, '/');
  try {
    const res = await fetch(`${base}status.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    const s: Status = await res.json();

    const dot = $('[data-stat-dot]');
    if (s.server === 'online') {
      setText('server', '運作中');
      dot?.classList.replace('bg-silver-500', 'bg-frost-400');
      dot?.classList.add('pulse-dot');
    } else if (s.server === 'offline') {
      setText('server', '維護中');
    }

    const onlineEl = $('[data-stat="online"]');
    if (onlineEl && typeof s.online === 'number') countUp(onlineEl, s.online);

    const known = s.bosses.filter((b) => b.alive !== null);
    if (known.length) setText('bosses', `${known.filter((b) => b.alive).length} / ${s.bosses.length}`);

    if (s.updated) {
      const d = new Date(s.updated);
      setText('updated', d.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }));
    } else {
      setText('note', '即時資料尚未接上');
    }

    renderBosses(s.bosses);
    renderCastles(s.castles);
    renderMap(s.castles);
    ranks = s.ranks ?? {};
    const active = document.querySelector<HTMLButtonElement>('[data-rank-tab][aria-selected="true"]');
    renderRank(active?.dataset.rankTab ?? 'level');
  } catch {
    setText('note', '即時資料暫時無法讀取');
    renderBosses([]);
    renderCastles([]);
    renderMap([]);
    renderRank('');
  }
}
loadStatus();
