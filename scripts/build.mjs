// Vẽ ảnh SVG cho README từ content.mjs. Chữ được đổi thành nét vẽ vì GitHub không tải font trong ảnh.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import * as si from 'simple-icons';
import { career, name, socials, tech, typed } from './content.mjs';

const require = createRequire(import.meta.url);
const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: { fg: '#e6edf3', mut: '#9198a1', line: '#30363d', card: '#151b23', acc: '#6ea8fe', edge: '#6e7681', bg: '#0d1117' },
  light: { fg: '#1f2328', mut: '#59636e', line: '#d1d9e0', card: '#f6f8fa', acc: '#1d5fe0', edge: '#818b98', bg: '#ffffff' },
};

// ---------- chữ ----------
const load = (family, weight) =>
  ['latin', 'vietnamese', 'latin-ext'].map((subset) => {
    const b = readFileSync(require.resolve(`@fontsource/${family}/files/${family}-${subset}-${weight}-normal.woff`));
    return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  });
const FONTS = { mono: load('jetbrains-mono', 400), bold: load('jetbrains-mono', 700), sans: load('inter', 400) };

// Mỗi chữ cái chỉ vẽ một lần trong mỗi file, các chỗ khác dùng lại bằng <use>.
let shapes = new Map();

/** Trả về nét vẽ, chiều rộng và bề ngang một ký tự của một dòng chữ. */
function text(str, { font = 'mono', size = 13, x = 0, y = 0, spacing = 0, anchor = 'start' }) {
  const glyphs = [...str].map((ch) => {
    const f = FONTS[font].find((f) => f.charToGlyphIndex(ch) > 0);
    if (!f) throw new Error(`Font không có ký tự "${ch}" trong "${str}"`);
    const g = f.charToGlyph(ch);
    return { g, f, adv: (g.advanceWidth / f.unitsPerEm) * size + spacing * size };
  });
  const width = glyphs.reduce((s, g) => s + g.adv, 0);
  let cx = anchor === 'end' ? x - width : x;
  let d = '';
  for (const { g, f, adv } of glyphs) {
    const key = `${font}|${size}|${g.unicode}`;
    const outline = shapes.get(key)?.outline ?? g.getPath(0, 0, size, undefined, f).toPathData(2);
    if (outline) {
      if (!shapes.has(key)) shapes.set(key, { id: `g${shapes.size.toString(36)}`, outline });
      d += `<use href="#${shapes.get(key).id}" x="${+cx.toFixed(2)}" y="${+y.toFixed(2)}"/>`;
    }
    cx += adv;
  }
  return { d, width, step: glyphs[0]?.adv ?? 0 };
}
const path = (d, fill) => `<g fill="${fill}">${d}</g>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function svg(w, h, title, body) {
  const defs = [...shapes.values()].map((g) => `<path id="${g.id}" d="${g.outline}"/>`).join('');
  shapes = new Map();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><defs>${defs}</defs>${body}</svg>\n`;
}
const save = (file, data) => writeFileSync(new URL(file, OUT), data);

// ---------- logo ----------
// Hai logo không có trong simple-icons.
const OWN_ICONS = {
  linkedin: { hex: '0A66C2', path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  globe: { hex: '8b949e', path: 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm7.9 7h-3.3a16 16 0 0 0-1.6-4.3A9 9 0 0 1 19.9 8ZM12 3.1c.9 1.200 1.800 2.900 2.400 4.900H9.600C10.200 6 11.100 4.300 12 3.100ZM3.300 14a9 9 0 0 1 0-4h3.800a18 18 0 0 0 0 4Zm.8 2h3.300a16 16 0 0 0 1.600 4.300A9 9 0 0 1 4.100 16Zm3.300-8H4.100A9 9 0 0 1 9 3.700 16 16 0 0 0 7.400 8ZM12 20.900c-.9-1.200-1.800-2.900-2.400-4.900h4.800c-.6 2-1.500 3.700-2.400 4.900Zm2.800-6.900H9.200a16 16 0 0 1 0-4h5.600a16 16 0 0 1 0 4Zm.2 6.300a16 16 0 0 0 1.600-4.300h3.300a9 9 0 0 1-4.900 4.300Zm1.900-6.300a18 18 0 0 0 0-4h3.800a9 9 0 0 1 0 4Z' },
};
// Logo đen hoặc quá tối / quá nhạt trên một nền thì đổi màu cho dễ thấy.
const WHITE_ON_DARK = ['nextdotjs', 'expo', 'shadcnui', 'cursor', 'github', 'socketdotio', 'angular'];
const RECOLOR = {
  dark: { dotnet: '9780e5', css: 'a98be0', typeorm: 'ff5a50', linkedin: '3b8ee0' },
  light: { javascript: 'b59b00', react: '0c8fb8', supabase: '249a62', tailwindcss: '0891b2', vuedotjs: '2f9d6c', swagger: '5a9e12' },
};
function icon(slug, theme) {
  const i = OWN_ICONS[slug] ?? si[`si${slug[0].toUpperCase()}${slug.slice(1)}`];
  if (!i) throw new Error(`Không có logo "${slug}" trong simple-icons`);
  const hex = theme === 'dark' && WHITE_ON_DARK.includes(slug) ? 'ffffff' : (RECOLOR[theme][slug] ?? i.hex);
  return { path: i.path, hex };
}

const BADGE_H = 30;
function badge([slug, label], theme, x = 0, y = 0) {
  const c = THEMES[theme];
  const tx = slug ? 33 : 11;
  const t = text(label, { size: 13, x: x + tx, y: y + 19.6 });
  const w = Math.ceil(tx + t.width + 11);
  const logo = slug
    ? (({ path: p, hex }) => `<path transform="translate(${x + 11} ${y + 7.5}) scale(.625)" fill="#${hex}" d="${p}"/>`)(icon(slug, theme))
    : '';
  const box = `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${BADGE_H - 1}" rx="6" fill="${c.card}" stroke="${c.line}"/>`;
  return { w, body: box + logo + path(t.d, c.fg) };
}

// ---------- đầu trang ----------
function header(theme, small) {
  const c = THEMES[theme];
  const W = small ? 358 : 846;
  const [ns, ts] = small ? [37, 17] : [48, 20];
  const n = text(name, { font: 'bold', size: ns, y: ns * 0.93, spacing: -0.045 });
  const base = ns * 1.15 + 10 + ts;
  const H = Math.ceil(base + ts * 0.5);
  const SLOT = 5; // giây cho mỗi dòng: gõ, dừng, xóa
  const total = SLOT * typed.length;
  const top = base - ts * 0.95;
  const cur = { w: ts * 0.55, h: ts * 1.2 };

  let clips = '';
  let lines = '';
  const cursor = [[0, 0]];
  typed.forEach((str, i) => {
    const t = text(str, { size: ts, y: base });
    const len = [...str].length;
    const frames = [[0, 0]];
    for (let k = 1; k <= len; k++) frames.push([i * SLOT + 0.2 + (k / len) * 1.4, k * t.step]);
    for (let k = len - 1; k >= 0; k--) frames.push([i * SLOT + 4.1 + ((len - k) / len) * 0.7, k * t.step]);
    cursor.push(...frames.slice(1));
    const at = (v) => v.map(([s]) => (s / total).toFixed(4)).join(';');
    const val = (v) => v.map(([, x]) => x.toFixed(1)).join(';');
    clips += `<clipPath id="t${i}"><rect y="${top - 4}" width="0" height="${cur.h + 10}"><animate attributeName="width" calcMode="discrete" dur="${total}s" repeatCount="indefinite" keyTimes="${at(frames)}" values="${val(frames)}"/></rect></clipPath>`;
    lines += `<g clip-path="url(#t${i})">${path(t.d, c.acc)}</g>`;
  });
  const keyTimes = cursor.map(([s]) => (s / total).toFixed(4)).join(';');
  const xs = cursor.map(([, x]) => (x + 3).toFixed(1)).join(';');
  const still = text(typed[0], { size: ts, y: base });
  return svg(
    W, H, `${name}, ${typed[0]}`,
    `<style>.s{display:none}@keyframes b{50%{opacity:0}}.c{animation:b 1.1s steps(1) infinite}@media(prefers-reduced-motion:reduce){.m{display:none}.s{display:inline}}</style><defs>${clips}</defs>` +
      path(n.d, c.fg) +
      `<g class="m">${lines}<rect class="c" x="3" y="${top}" width="${cur.w}" height="${cur.h}" fill="${c.acc}"><animate attributeName="x" calcMode="discrete" dur="${total}s" repeatCount="indefinite" keyTimes="${keyTimes}" values="${xs}"/></rect></g>` +
      `<g class="s">${path(still.d, c.acc)}<rect x="${still.width + 3}" y="${top}" width="${cur.w}" height="${cur.h}" fill="${c.acc}"/></g>`,
  );
}

// ---------- công nghệ ----------
function techStack(theme, small) {
  const c = THEMES[theme];
  const W = small ? 358 : 846;
  const left = small ? 0 : 112;
  const GAP = 8;
  let y = 0;
  let body = '';
  for (const [group, items] of tech) {
    body += path(text(group, { size: 13.5, y: y + (small ? 14 : 19.8) }).d, c.mut);
    if (small) y += 28;
    let x = left;
    for (const item of items) {
      if (x > left && x + badge(item, theme).w > W) { x = left; y += BADGE_H + GAP; }
      const b = badge(item, theme, x, y);
      body += b.body;
      x += b.w + GAP;
    }
    y += BADGE_H + (small ? 18 : 14);
  }
  return svg(W, y - (small ? 18 : 14), `Tech stack. ${techAlt}`, body);
}
const techAlt = tech.map(([g, items]) => `${g}: ${items.map(([, l]) => l).join(', ')}`).join('. ');

// ---------- chặng đường ----------
function careerLog(theme, small) {
  const c = THEMES[theme];
  const W = small ? 358 : 846;
  const RH = small ? 54 : 38;
  const X = (lane) => 8 + lane * (small ? 15 : 22);
  const Y = (row) => row * RH + 15;
  const color = [c.fg, c.edge, c.mut, c.acc];
  const k = RH * 0.72;
  const r1 = (v) => +v.toFixed(1);

  let lines = '';
  for (const lane of [...new Set(career.map((e) => e.lane))].sort((a, b) => b - a)) {
    const rows = career.flatMap((e, i) => (e.lane === lane ? [i] : []));
    const [first, last] = [rows[0], rows.at(-1)];
    let d;
    if (lane === 0) d = `M${X(0)} ${Y(last)}V${Y(first)}`;
    else {
      const y = Y(last);
      d = career[last].from ? `M${X(0)} ${r1(y + k)}C${X(0)} ${r1(y + k * 0.4)} ${X(lane)} ${r1(y + k * 0.6)} ${X(lane)} ${y}` : `M${X(lane)} ${y}`;
      const m = career.findIndex((e) => e.merge === lane);
      if (m >= 0) d += `V${r1(Y(m) + k)}C${X(lane)} ${r1(Y(m) + k * 0.4)} ${X(0)} ${r1(Y(m) + k * 0.6)} ${X(0)} ${Y(m)}`;
      else if (first !== last) d += `V${Y(first)}`;
    }
    lines += `<path d="${d}" fill="none" stroke="${color[lane]}" stroke-width="2"/>`;
  }
  let rows = '';
  career.forEach((e, i) => {
    const now = i === 0;
    lines += `<circle cx="${X(e.lane)}" cy="${Y(i)}" r="${now ? 6 : 5}" fill="${now ? c.bg : color[e.lane]}" stroke="${now ? color[e.lane] : c.bg}" stroke-width="${now ? 3 : 2}"/>`;
    const tx = X(3) + (small ? 20 : 30);
    if (small) {
      rows += path(text(e.text, { font: 'sans', size: 15, x: tx, y: Y(i) + 5 }).d, c.fg);
      rows += path(text(e.date, { size: 12, x: tx, y: Y(i) + 24 }).d, c.mut);
    } else {
      rows += path(text(e.date, { size: 13, x: tx, y: Y(i) + 4.6 }).d, c.mut);
      rows += path(text(e.text, { font: 'sans', size: 16, x: tx + 88, y: Y(i) + 5.6 }).d, c.fg);
      rows += path(text(e.tag, { size: 12.5, x: W, y: Y(i) + 4.6, anchor: 'end' }).d, e.lane === 3 ? c.acc : c.mut);
    }
  });
  const H = Y(career.length - 1) + (small ? 30 : 14);
  return svg(W, H, `Career log. ${career.map((e) => `${e.date}: ${e.text}`).join('. ')}`, lines + rows);
}

for (const theme of ['dark', 'light']) {
  for (const small of [false, true]) {
    const suffix = `${small ? '-mobile' : ''}-${theme}.svg`;
    save(`header${suffix}`, header(theme, small));
    save(`tech${suffix}`, techStack(theme, small));
    save(`career${suffix}`, careerLog(theme, small));
  }
  for (const s of socials) {
    const b = badge(s, theme);
    save(`social-${s[1].toLowerCase()}-${theme}.svg`, svg(b.w, BADGE_H, s[1], b.body));
  }
}
console.log('Đã vẽ xong ảnh trong assets/');
