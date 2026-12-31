// node scripts/brand.mjs — redraws every picture made from the logo: site icons, the link preview and the channel artwork.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const font = readFileSync('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2', 'base64');
const mark = readFileSync('brand/mark.svg', 'utf8');
const markDark = readFileSync('brand/mark-on-dark.svg', 'utf8');
const markTile = readFileSync('public/favicon.svg', 'utf8').replace(/<rect[^>]*\/>/, '');
const word = (svg) => `<div class="word">${svg}<span>bare<i>bots</i></span></div>`;
const css = `@font-face{font-family:B;src:url(data:font/woff2;base64,${font});font-weight:200 800}
*{box-sizing:border-box}html,body{margin:0;height:100%}body{display:grid;place-content:center;justify-items:center;text-align:center;font-family:B;color:#1D1C1A}
i{font-style:normal;color:#2B29C4}.word{display:flex;align-items:center;font-weight:750;letter-spacing:-.045em;line-height:1;font-size:var(--s);gap:.08em}.word svg{width:1.02em;height:1.02em}
p{margin:.75em 0 0;font-weight:600;letter-spacing:-.02em;line-height:1.2}
.light{background:radial-gradient(#C9CDE4 1.6px,transparent 1.7px) 0 0/28px 28px,#F1F3FB}
.dark{background:radial-gradient(#2B2D66 2.4px,transparent 2.5px) 0 0/44px 44px,#15163F;color:#FCFBF8}.dark i{color:#A9A8FF}`;

const tile = `<body style="background:#3D3BF3">${markTile.replace('<svg ', '<svg style="width:100vw;height:100vh;display:block" ')}`;
const pictures = [
  ['public/apple-touch-icon.png', 180, 180, tile],
  ['public/img/share.png', 1200, 630, `<body class="light" style="--s:168px">${word(mark)}<p style="font-size:46px">Move it until you <i>get it</i>.</p>`],
  ['brand/logo.png', 1600, 480, `<body style="--s:280px">${word(mark)}`],
  ['brand/logo-on-dark.png', 1600, 480, `<body style="--s:280px;color:#FCFBF8"><style>i{color:#A9A8FF}</style>${word(markDark)}`],
  ['brand/youtube-picture.png', 800, 800, tile],
  ['brand/youtube-watermark.png', 150, 150, tile],
  // Phones show only the middle 1546 x 423 of the banner, so all the words stay inside it.
  ['brand/youtube-banner.png', 2560, 1440, `<body class="dark" style="--s:210px">${word(markDark)}<p style="font-size:60px">Robotics with nothing hidden.</p>`],
];

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'chrome' });
for (const [path, width, height, body] of pictures) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<!doctype html><style>${css}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path, omitBackground: true });
  await page.close();
}
await browser.close();
