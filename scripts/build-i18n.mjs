#!/usr/bin/env node
/*
 * Builds the localized orehruoy.com pages from the English sources.
 *   node scripts/build-i18n.mjs
 * Sources : index.html, Cranklings/index.html (English, used as templates)
 * Strings : i18n/strings.json  { "<english text>": { de, es, fr, ja, pt }, ... }
 *           i18n/ui.json       switcher labels per language
 * Output  : /<lang>/index.html and /<lang>/Cranklings/index.html (committed; served as static files)
 * The English pages are not rewritten here; their hreflang tags, switcher and
 * lang-banner script are added by hand once and checked below.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://orehruoy.com';
const LANGS = ['de', 'es', 'fr', 'ja', 'pt'];
const ALL = ['en', ...LANGS];
const PAGES = [
  { id: 'home', src: 'index.html', urlPath: '/', out: (l) => `${l}/index.html` },
  { id: 'cranklings', src: 'Cranklings/index.html', urlPath: '/Cranklings/', out: (l) => `${l}/Cranklings/index.html` },
];

const strings = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/strings.json'), 'utf8'));
const ui = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/ui.json'), 'utf8'));

const urlFor = (lang, page) => SITE + (lang === 'en' ? '' : '/' + lang) + page.urlPath;
const pathFor = (lang, page) => (lang === 'en' ? '' : '/' + lang) + page.urlPath;

function hreflangBlock(page, indent = '  ') {
  const lines = ALL.map((l) => `${indent}<link rel="alternate" hreflang="${l}" href="${urlFor(l, page)}">`);
  lines.push(`${indent}<link rel="alternate" hreflang="x-default" href="${urlFor('en', page)}">`);
  return lines.join('\n');
}

function switcher(lang, page) {
  const u = ui[lang];
  const items = ALL.map((l) => {
    const cur = l === lang ? ' aria-current="true"' : '';
    return `        <li><a href="${pathFor(l, page)}" hreflang="${l}" lang="${l}"${cur}><span class="lang-code">${l.toUpperCase()}</span> <span class="lang-name">${ui[l].native}</span></a></li>`;
  }).join('\n');
  return `      <details class="lang-switch">
        <summary aria-label="${u.switchLabel}: ${ui[lang].native}"><svg class="lang-globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.25"/><path d="M2.75 12h18.5M12 2.75c2.6 2.6 3.9 5.7 3.9 9.25s-1.3 6.65-3.9 9.25c-2.6-2.6-3.9-5.7-3.9-9.25S9.4 5.35 12 2.75z"/></svg><span>${lang.toUpperCase()}</span></summary>
        <ul class="lang-menu" aria-label="${u.switchLabel}">
${items}
        </ul>
      </details>`;
}

function mapOutsideCode(html, fn) {
  const parts = html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/i);
  return parts.map((p, i) => (i % 2 === 1 ? p : fn(p))).join('');
}

function translate(html, lang) {
  const tr = (text) => {
    const key = text.replace(/\s+/g, ' ').trim();
    if (!key) return null;
    const e = strings[key];
    if (!e) return null;
    return e[lang] ?? null;
  };
  return mapOutsideCode(html, (chunk) => {
    let out = chunk.replace(/>([^<>]+)</g, (m, inner) => {
      const t = tr(inner);
      if (t == null) return m;
      const lead = inner.match(/^\s*/)[0];
      const trail = inner.match(/\s*$/)[0];
      return '>' + lead + t + trail + '<';
    });
    out = out.replace(/\b(alt|aria-label|data-caption|data-title|content)="([^"]*)"/g, (m, attr, val, off, s) => {
      if (attr === 'content') {
        const tagStart = s.lastIndexOf('<', off);
        if (!/(?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)")/.test(s.slice(tagStart, off))) return m;
      }
      const t = tr(val);
      return t == null ? m : `${attr}="${t}"`;
    });
    return out;
  });
}

function rootRelative(html) {
  return html.replace(/\b(href|src|data-lightbox)="([^"]*)"/g, (m, attr, url) => {
    if (url === '' || /^(#|\/|https?:|mailto:|\/\/|data:|tel:)/.test(url)) return m;
    return `${attr}="/${url.replace(/^\.\.\//, '')}"`;
  });
}

function buildPage(page, lang) {
  let html = fs.readFileSync(path.join(ROOT, page.src), 'utf8');
  html = html.replace(/\n?\s*<script src="\/lang-banner\.js" defer><\/script>/g, '');
  html = html.replace(/\n(?:\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+">)+/g, '');
  html = html.replace(/\n\s*<details class="lang-switch">[\s\S]*?<\/details>/g, '');

  html = translate(html, lang);
  html = rootRelative(html);

  html = html.replace('<html lang="en">', `<html lang="${lang}">`);
  html = html.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${urlFor(lang, page)}">\n${hreflangBlock(page)}`);
  html = html.replace(/<meta property="og:url" content="[^"]+">/, `<meta property="og:url" content="${urlFor(lang, page)}">`);

  if (page.id === 'home') {
    html = html.replace('href="https://orehruoy.com/Cranklings/">', `href="/${lang}/Cranklings/">`);
  } else {
    html = html.replace('<a class="nav-logo" href="https://orehruoy.com/">', `<a class="nav-logo" href="/${lang}/">`);
    html = html.replace('href="https://orehruoy.com/#apps"', `href="/${lang}/#apps"`);
    html = html.replace('href="https://orehruoy.com/#contact"', `href="/${lang}/#contact"`);
    html = html.replace('href="https://orehruoy.com/">&larr;', `href="/${lang}/">&larr;`);
    html = html.replace('"url": "https://orehruoy.com/Cranklings/"', `"url": "${urlFor(lang, page)}",\n    "inLanguage": "${lang}"`);
  }

  html = html.replace(/(\n(\s*)<\/div>)(\n\s*<\/nav>)/, (m, closeDiv, ind, navClose) => `${closeDiv}\n${switcher(lang, page)}${navClose}`);

  const out = path.join(ROOT, page.out(lang));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}

for (const page of PAGES) for (const lang of LANGS) console.log('wrote', path.relative(ROOT, buildPage(page, lang)));

for (const page of PAGES) {
  const en = fs.readFileSync(path.join(ROOT, page.src), 'utf8');
  for (const l of [...ALL, 'x-default']) {
    const href = urlFor(l === 'x-default' ? 'en' : l, page);
    if (!en.includes(`<link rel="alternate" hreflang="${l}" href="${href}">`)) console.warn(`WARN ${page.src} missing hreflang ${l}`);
  }
  if (!en.includes('class="lang-switch"')) console.warn(`WARN ${page.src} missing language switcher`);
  if (!en.includes('/lang-banner.js')) console.warn(`WARN ${page.src} missing lang-banner.js`);
}
