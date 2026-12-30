import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const fontDir = '/workspace/pomodoro-video/fonts';
const fontFiles = [
  path.join(fontDir, 'JetBrainsMono-Bold.ttf'),
  path.join(fontDir, 'JetBrainsMono-Medium.ttf'),
].filter((f) => fs.existsSync(f));

const FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

// 3x3 Matrix tiles used across both Icon and OG Image:
// Path: (0,0) +4 -> (0,1) +5 -> (1,1) +3  === 12
const MATRIX_3X3 = [
  { r: 0, c: 0, op: 'add', sign: '+', val: '4', step: 1 },
  { r: 0, c: 1, op: 'add', sign: '+', val: '5', step: 2 },
  { r: 0, c: 2, op: 'sub', sign: '−', val: '2', step: 0 },
  { r: 1, c: 0, op: 'sub', sign: '−', val: '1', step: 0 },
  { r: 1, c: 1, op: 'add', sign: '+', val: '3', step: 3 },
  { r: 1, c: 2, op: 'add', sign: '+', val: '6', step: 0 },
  { r: 2, c: 0, op: 'add', sign: '+', val: '2', step: 0 },
  { r: 2, c: 1, op: 'mul', sign: '×', val: '2', step: 0 },
  { r: 2, c: 2, op: 'add', sign: '+', val: '7', step: 0 },
];

function tileStyle(tile) {
  if (tile.step > 0) {
    return {
      fill: '#6ee7b7',
      signColor: '#111111',
      numColor: '#111111',
    };
  }
  if (tile.op === 'sub') {
    return { fill: '#fff0f2', signColor: '#e11d48', numColor: '#111111' };
  }
  if (tile.op === 'mul') {
    return { fill: '#fff4cc', signColor: '#d97706', numColor: '#111111' };
  }
  return { fill: '#ffffff', signColor: '#1d4ed8', numColor: '#111111' };
}

function buildIconSVG() {
  // 512x512 Neo-Brutalist 3x3 Matrix Icon
  const centers = [132, 248, 364];
  const radius = 47;

  const pathPts = [
    [centers[0], centers[0]],
    [centers[1], centers[0]],
    [centers[1], centers[1]],
  ]
    .map(([x, y]) => `${x},${y}`)
    .join(' ');

  const tilesMarkup = MATRIX_3X3.map((t) => {
    const cx = centers[t.c];
    const cy = centers[t.r];
    const st = tileStyle(t);
    return `
      <circle cx="${cx + 5}" cy="${cy + 5}" r="${radius}" fill="#111111"/>
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="${st.fill}" stroke="#111111" stroke-width="9"/>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-family="${FONT}" font-size="42" font-weight="700" letter-spacing="-2">
        <tspan fill="${st.signColor}">${t.sign}</tspan><tspan fill="${st.numColor}">${t.val}</tspan>
      </text>
    `;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <!-- Outer Hard Shadow -->
  <rect x="34" y="34" width="456" height="456" rx="108" fill="#111111"/>
  <!-- Outer Yellow Frame -->
  <rect x="16" y="16" width="456" height="456" rx="108" fill="#ffcd46" stroke="#111111" stroke-width="18"/>
  <!-- Inner Cream Board -->
  <rect x="52" y="52" width="388" height="388" rx="68" fill="#faf5e8" stroke="#111111" stroke-width="12"/>
  <!-- Connector Path under tiles -->
  <polyline points="${pathPts}" fill="none" stroke="#111111" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${pathPts}" fill="none" stroke="#6ee7b7" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- 3x3 Number Matrix Tiles -->
  ${tilesMarkup}
</svg>
`;
}

function buildOgSVG({ domainLabel, subtitle }) {
  // 1200x630 Neo-Brutalist OG Image featuring the 3x3 Matrix Board
  const boardX = 720;
  const boardY = 158;
  const boardSize = 414;
  const pad = 28;
  const cellStep = (boardSize - pad * 2) / 3;
  const centersX = [0, 1, 2].map((i) => Math.round(boardX + pad + cellStep * (i + 0.5)));
  const centersY = [0, 1, 2].map((i) => Math.round(boardY + pad + cellStep * (i + 0.5)));
  const radius = 50;

  const pathPts = [
    [centersX[0], centersY[0]],
    [centersX[1], centersY[0]],
    [centersX[1], centersY[1]],
  ]
    .map(([x, y]) => `${x},${y}`)
    .join(' ');

  const tilesMarkup = MATRIX_3X3.map((t) => {
    const cx = centersX[t.c];
    const cy = centersY[t.r];
    const st = tileStyle(t);
    const badge = t.step
      ? `
        <circle cx="${cx}" cy="${cy - radius + 2}" r="14" fill="#111111" stroke="#ffffff" stroke-width="3"/>
        <text x="${cx}" y="${cy - radius + 7}" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="700" fill="#ffffff">${t.step}</text>
      `
      : '';
    return `
      <circle cx="${cx + 5}" cy="${cy + 5}" r="${radius}" fill="#111111"/>
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="${st.fill}" stroke="#111111" stroke-width="5"/>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="${FONT}" font-size="40" font-weight="700" letter-spacing="-1.5">
        <tspan fill="${st.signColor}">${t.sign}</tspan><tspan fill="${st.numColor}">${t.val}</tspan>
      </text>
      ${badge}
    `;
  }).join('');

  // Floating score pill tucked in the gap between +3, +6, ×2, +7
  const fxX = centersX[1] + 24;
  const fxY = centersY[1] + 40;
  const domainPillW = Math.round(domainLabel.length * 11.2 + 64);

  const modeChips = [
    { label: 'Arcade', fill: '#ffcd46', x: 64, w: 102 },
    { label: 'Daily', fill: '#ffffff', x: 178, w: 90 },
    { label: 'Kids 3×3', fill: '#dff0ff', x: 280, w: 118 },
    { label: 'Nối dài', fill: '#6ee7b7', x: 410, w: 108 },
    { label: '× KHÓ', fill: '#c4b5fd', x: 530, w: 96 },
  ];

  const chipsMarkup = modeChips
    .map(
      (ch) => `
    <rect x="${ch.x + 3}" y="468" width="${ch.w}" height="36" rx="18" fill="#111111"/>
    <rect x="${ch.x}" y="465" width="${ch.w}" height="36" rx="18" fill="${ch.fill}" stroke="#111111" stroke-width="3"/>
    <text x="${ch.x + ch.w / 2}" y="488" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="700" fill="#111111">${ch.label}</text>
  `
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <pattern id="dotGrid" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="1.7" fill="#d8d0bc"/>
    </pattern>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="#faf5e8"/>
  <rect width="1200" height="630" fill="url(#dotGrid)"/>
  <!-- Outer Subtle Border Frame -->
  <rect x="18" y="18" width="1164" height="594" rx="28" fill="none" stroke="#111111" stroke-width="6"/>

  <!-- LEFT COLUMN -->
  <!-- Brand Pill -->
  <rect x="69" y="69" width="218" height="54" rx="16" fill="#111111"/>
  <rect x="64" y="64" width="218" height="54" rx="16" fill="#ffcd46" stroke="#111111" stroke-width="4.5"/>
  <text x="173" y="100" text-anchor="middle" font-family="${FONT}" font-size="29" font-weight="700" fill="#111111">cal2number</text>

  <!-- Path-to-N Tag -->
  <rect x="300" y="75" width="146" height="36" rx="18" fill="#ffffff" stroke="#111111" stroke-width="3"/>
  <text x="373" y="99" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="700" fill="#111111">PATH-TO-N</text>

  <!-- Headline -->
  <text x="64" y="198" font-family="${FONT}" font-size="56" font-weight="700" fill="#111111" letter-spacing="-2">Nối ô số.</text>
  <text x="64" y="268" font-family="${FONT}" font-size="56" font-weight="700" fill="#111111" letter-spacing="-2">Chạm đích</text>
  <!-- Highlight N Box -->
  <rect x="383" y="216" width="76" height="66" rx="14" fill="#111111"/>
  <rect x="378" y="211" width="76" height="66" rx="14" fill="#ffcd46" stroke="#111111" stroke-width="4.5"/>
  <text x="416" y="262" text-anchor="middle" font-family="${FONT}" font-size="50" font-weight="700" fill="#111111">N</text>
  <text x="460" y="268" font-family="${FONT}" font-size="56" font-weight="700" fill="#111111">.</text>

  <!-- Subtitle -->
  <text x="64" y="324" font-family="${FONT}" font-size="20" font-weight="500" fill="#3f3f46">${subtitle}</text>

  <!-- Live Expression Bar Preview -->
  <rect x="70" y="362" width="560" height="74" rx="18" fill="#111111"/>
  <rect x="64" y="356" width="560" height="74" rx="18" fill="#6ee7b7" stroke="#111111" stroke-width="4.5"/>
  <text x="86" y="381" font-family="${FONT}" font-size="12.5" font-weight="700" fill="#065f46" letter-spacing="1">BIỂU THỨC TRỰC TIẾP (3 NÚT)</text>
  <text x="86" y="415" font-family="${FONT}" font-size="27" font-weight="700" fill="#111111">4 + 5 + 3 =</text>
  <rect x="292" y="386" width="96" height="34" rx="17" fill="#111111"/>
  <text x="340" y="410" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="700" fill="#6ee7b7">12 ✓</text>
  <!-- Mini square ? badge on right of expr bar -->
  <rect x="568" y="375" width="38" height="38" rx="10" fill="#fff4d4" stroke="#111111" stroke-width="3"/>
  <text x="587" y="401" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="700" fill="#111111">?</text>

  <!-- 5 Mode Chips -->
  ${chipsMarkup}

  <!-- Domain Footer -->
  <rect x="68" y="534" width="${domainPillW}" height="44" rx="12" fill="#111111"/>
  <rect x="64" y="530" width="${domainPillW}" height="44" rx="12" fill="#ffffff" stroke="#111111" stroke-width="3.5"/>
  <circle cx="88" cy="552" r="7" fill="#0db576" stroke="#111111" stroke-width="2"/>
  <text x="108" y="558" font-family="${FONT}" font-size="18" font-weight="700" fill="#111111">${domainLabel}</text>

  <!-- RIGHT COLUMN: MINI HUD + 3x3 BOARD -->
  <!-- Mini HUD Target Card -->
  <rect x="726" y="64" width="224" height="76" rx="16" fill="#111111"/>
  <rect x="720" y="58" width="224" height="76" rx="16" fill="#ffcd46" stroke="#111111" stroke-width="4.5"/>
  <text x="742" y="84" font-family="${FONT}" font-size="13" font-weight="700" fill="#111111">MỤC TIÊU N</text>
  <rect x="850" y="68" width="76" height="22" rx="11" fill="#d6f5e3" stroke="#111111" stroke-width="2"/>
  <text x="888" y="84" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="700" fill="#111111">8 cách</text>
  <text x="832" y="125" text-anchor="middle" font-family="${FONT}" font-size="38" font-weight="700" fill="#111111">12</text>

  <!-- Mini HUD Score Card -->
  <rect x="966" y="64" width="174" height="76" rx="16" fill="#111111"/>
  <rect x="960" y="58" width="174" height="76" rx="16" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <text x="980" y="84" font-family="${FONT}" font-size="13" font-weight="700" fill="#52525b">ĐIỂM • STREAK</text>
  <text x="980" y="122" font-family="${FONT}" font-size="34" font-weight="700" fill="#111111">1240</text>

  <!-- 3x3 Board Card -->
  <rect x="${boardX + 8}" y="${boardY + 8}" width="${boardSize}" height="${boardSize}" rx="28" fill="#111111"/>
  <rect x="${boardX}" y="${boardY}" width="${boardSize}" height="${boardSize}" rx="28" fill="#ffffff" stroke="#111111" stroke-width="5.5"/>

  <!-- SVG Path Connector -->
  <polyline points="${pathPts}" fill="none" stroke="#111111" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="${pathPts}" fill="none" stroke="#6ee7b7" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- 3x3 Matrix Tiles -->
  ${tilesMarkup}

  <!-- Floating Score Badge -->
  <rect x="${fxX + 3}" y="${fxY + 3}" width="114" height="34" rx="17" fill="#111111"/>
  <rect x="${fxX}" y="${fxY}" width="114" height="34" rx="17" fill="#ffcd46" stroke="#111111" stroke-width="3"/>
  <text x="${fxX + 57}" y="${fxY + 23}" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="700" fill="#111111">+95 +3s</text>
</svg>
`;
}

function renderPng(svg, width, outPath) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      fontFiles,
      loadSystemFonts: false,
      defaultFontFamily: 'JetBrains Mono',
    },
  });
  const pngData = resvg.render().asPng();
  fs.writeFileSync(outPath, pngData);
  console.log(`Generated ${path.relative(rootDir, outPath)} (${pngData.length} bytes)`);
}

const iconSvg = buildIconSVG();
const gameOgSvg = buildOgSVG({
  domainLabel: 'game-cal2number.nexties.app',
  subtitle: 'Giải đố toán học 8 hướng • Chơi ngay trên web',
});
const landingOgSvg = buildOgSVG({
  domainLabel: 'cal2number.nexties.app',
  subtitle: 'Giải đố toán học 8 hướng • 5 chế độ • Offline-first',
});

for (const dir of ['game', 'landing']) {
  const outDir = path.join(rootDir, dir);
  fs.writeFileSync(path.join(outDir, 'icon.svg'), iconSvg, 'utf8');
  console.log(`Generated ${dir}/icon.svg`);
  renderPng(iconSvg, 180, path.join(outDir, 'apple-touch-icon.png'));
  renderPng(iconSvg, 192, path.join(outDir, 'icon-192.png'));
  renderPng(iconSvg, 512, path.join(outDir, 'icon-512.png'));
}

renderPng(gameOgSvg, 1200, path.join(rootDir, 'game', 'og-image.png'));
renderPng(landingOgSvg, 1200, path.join(rootDir, 'landing', 'og-image.png'));
