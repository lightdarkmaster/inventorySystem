// Builds the project documentation as a PDF.
//
// Run with: npm run docs:pdf     (complete documentation package)
//           npm run docs:guide   (standalone "How to Run the System" guide)
//
// The script converts Markdown documents to HTML, renders Mermaid diagrams in
// headless Chrome, and prints the result to PDF. It uses the Chrome already
// installed on the machine, so no browser download is required.

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const MERMAID_BUNDLE = path.join(ROOT, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js');

// --guide builds only the setup guide; the default builds the full package.
const GUIDE_MODE = process.argv.includes('--guide');

const FULL_DOCUMENTS = [
  {
    key: 'report',
    part: 'Part I',
    partTitle: 'Main Project Report',
    title: 'Inventory Management System',
    file: 'DOCUMENTATION.md',
  },
  {
    key: 'oop',
    part: 'Part II',
    partTitle: 'Object-Oriented Design',
    title: 'OOP Matrix',
    file: 'OOP-MATRIX.md',
  },
  {
    key: 'testing',
    part: 'Part III',
    partTitle: 'Verification',
    title: 'Testing Report',
    file: 'TESTING.md',
  },
  {
    key: 'compliance',
    part: 'Part IV',
    partTitle: 'Requirements',
    title: 'IT 233 Compliance Checklist',
    file: 'COMPLIANCE-CHECKLIST.md',
  },
  {
    key: 'demo',
    part: 'Part V',
    partTitle: 'Demonstration and Defense',
    title: '5–7 Minute Demonstration Script',
    file: 'DEMO-SCRIPT.md',
  },
  {
    key: 'viva',
    part: 'Part V',
    partTitle: 'Demonstration and Defense',
    title: 'Viva / Defense Cheat Sheet',
    file: 'VIVA-CHEATSHEET.md',
  },
  {
    key: 'screenshots',
    part: 'Part VI',
    partTitle: 'Visual Evidence',
    title: 'Screenshot Checklist and Captions',
    file: 'SCREENSHOTS.md',
  },
  {
    key: 'source',
    part: 'Part VII',
    partTitle: 'Appendix',
    title: 'Full Source Code Listings',
    file: 'SOURCE-LISTINGS.md',
  },
];

const GUIDE_DOCUMENTS = [
  {
    key: 'guide',
    part: 'Setup Guide',
    partTitle: 'Step by Step',
    title: 'How to Run the System',
    file: 'RUNNING-THE-SYSTEM.md',
  },
];

const DOCUMENTS = GUIDE_MODE ? GUIDE_DOCUMENTS : FULL_DOCUMENTS;
const OUTPUT = path.join(
  DOCS,
  GUIDE_MODE
    ? 'Inventory-Management-System-How-to-Run.pdf'
    : 'Inventory-Management-System-Full-Documentation.pdf'
);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const CSS = String.raw`
  :root {
    --ink: #223238;
    --muted: #5f7379;
    --teal: #0f766e;
    --teal-dark: #0b4f4a;
    --teal-soft: #e6f3f0;
    --line: #d6e3e0;
    --paper: #ffffff;
    --code: #f5f8f7;
  }

  * { box-sizing: border-box; }

  html, body {
    margin: 0;
    padding: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: "Segoe UI", "Segoe UI Emoji", Arial, sans-serif;
    font-size: 9.6pt;
    line-height: 1.55;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  @page {
    size: A4;
    margin: 18mm 15mm 17mm 15mm;
  }

  a {
    color: var(--teal);
    text-decoration: none;
    overflow-wrap: anywhere;
  }

  p { margin: 0 0 7pt; orphans: 3; widows: 3; }

  strong { color: #173a36; }

  h1, h2, h3, h4 {
    color: var(--teal-dark);
    line-height: 1.2;
    break-after: avoid;
    page-break-after: avoid;
  }

  h1 {
    margin: 0 0 10pt;
    font-size: 27pt;
    letter-spacing: -0.025em;
    font-weight: 750;
  }

  h2 {
    margin: 19pt 0 8pt;
    padding-bottom: 4pt;
    border-bottom: 1.2pt solid var(--line);
    font-size: 15.5pt;
    letter-spacing: -0.01em;
  }

  h3 {
    margin: 14pt 0 5pt;
    font-size: 11.5pt;
  }

  h4 {
    margin: 11pt 0 4pt;
    font-size: 10pt;
  }

  ul, ol { margin: 0 0 8pt 16pt; padding: 0; }
  li { margin: 0 0 3pt; }

  hr {
    border: 0;
    border-top: 1pt solid var(--line);
    margin: 14pt 0;
  }

  blockquote {
    margin: 10pt 0;
    padding: 8pt 11pt;
    border-left: 3pt solid #d9a441;
    background: #fff9ec;
    color: #5b471f;
    break-inside: avoid;
  }

  blockquote p:last-child { margin-bottom: 0; }

  code {
    padding: 0.5pt 3pt;
    border-radius: 2pt;
    background: #edf3f2;
    color: #0b4f4a;
    font-family: Consolas, "Cascadia Mono", "Courier New", monospace;
    font-size: 8.1pt;
  }

  pre {
    margin: 8pt 0 10pt;
    padding: 8pt 10pt;
    border: 0.7pt solid #d9e5e2;
    border-left: 2.6pt solid var(--teal);
    border-radius: 3pt;
    background: var(--code);
    color: #1e3237;
    font-size: 7.15pt;
    line-height: 1.38;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    break-inside: avoid;
  }

  pre code {
    padding: 0;
    background: transparent;
    color: inherit;
    font-size: inherit;
    white-space: inherit;
  }

  pre.mermaid {
    padding: 10pt;
    border: 0.7pt solid var(--line);
    border-left: 0.7pt solid var(--line);
    background: #fbfdfd;
    text-align: center;
    break-inside: avoid;
  }

  pre.mermaid svg {
    max-width: 100%;
    max-height: 218mm;
    height: auto;
  }

  table {
    width: 100%;
    margin: 7pt 0 11pt;
    border-collapse: collapse;
    border: 0.7pt solid #ccdcd8;
    font-size: 7.9pt;
    line-height: 1.4;
    break-inside: auto;
  }

  thead { display: table-header-group; }
  tr { break-inside: avoid; page-break-inside: avoid; }

  th {
    padding: 4.5pt 5pt;
    border: 0.6pt solid #c8d9d5;
    background: #e7f2ef;
    color: #0b4f4a;
    text-align: left;
    vertical-align: bottom;
    font-weight: 700;
  }

  td {
    padding: 4pt 5pt;
    border: 0.6pt solid #d7e4e1;
    vertical-align: top;
    overflow-wrap: anywhere;
  }

  tbody tr:nth-child(even) td { background: #f8fbfa; }

  td code, th code { font-size: 7.2pt; }

  img {
    display: block;
    max-width: 100%;
    max-height: 226mm;
    margin: 9pt auto 3pt;
    border: 0.7pt solid #cddeda;
    border-radius: 3pt;
    break-inside: avoid;
  }

  img + em, p > em:only-child {
    display: block;
    color: var(--muted);
    font-size: 8.2pt;
    text-align: center;
  }

  .cover {
    break-after: page;
    page-break-after: always;
  }

  .cover-card {
    position: relative;
    min-height: 246mm;
    padding: 18mm 17mm 16mm;
    color: #ffffff;
    border-top: 2.4mm solid #5eead4;
    border-left: 2.4mm solid #5eead4;
    background: linear-gradient(145deg, #0b3f3b 0%, #0d5a53 52%, #0f766e 100%);
  }

  .cover-top {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .cover-mark {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 19mm;
    height: 19mm;
    border: 0.55mm solid rgba(255, 255, 255, 0.55);
    border-radius: 3mm;
    font-size: 13pt;
    font-weight: 800;
    letter-spacing: 0.06em;
  }

  .cover-badge {
    padding: 2.2mm 4mm;
    border: 0.35mm solid rgba(255, 255, 255, 0.4);
    border-radius: 999px;
    font-size: 7.5pt;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .cover-main {
    position: relative;
    z-index: 1;
    margin-top: 28mm;
    max-width: 146mm;
  }

  .cover-eyebrow {
    margin-bottom: 4mm;
    color: #a7e8dc;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }

  .cover-title {
    margin: 0;
    color: #ffffff;
    font-size: 39pt;
    font-weight: 750;
    line-height: 1.02;
    letter-spacing: -0.04em;
  }

  .cover-subtitle {
    margin: 5mm 0 0;
    color: #d6f5ee;
    font-size: 17pt;
    font-weight: 300;
    letter-spacing: 0.01em;
  }

  .cover-desc {
    margin: 8mm 0 0;
    max-width: 132mm;
    color: rgba(255, 255, 255, 0.78);
    font-size: 9.4pt;
    line-height: 1.6;
  }

  .cover-meta {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 7mm 12mm;
    margin-top: 30mm;
    padding-top: 6mm;
    border-top: 0.35mm solid rgba(255, 255, 255, 0.25);
  }

  .cover-meta div { display: flex; flex: 1 1 34mm; flex-direction: column; gap: 1.2mm; }
  .cover-meta span {
    color: #9ddbd0;
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .cover-meta strong { color: #ffffff; font-size: 9.2pt; font-weight: 600; }

  .cover-footnote {
    margin-top: 5mm;
    color: #7a8d92;
    font-size: 8pt;
    text-align: center;
  }

  .toc-page { break-after: page; page-break-after: always; }

  .toc-title {
    margin: 0 0 12pt;
    font-size: 24pt;
  }

  .toc {
    margin-top: 4pt;
  }

  .toc-part {
    margin: 13pt 0 4pt;
    padding-bottom: 2.5pt;
    border-bottom: 1pt solid var(--line);
    color: var(--teal);
    font-size: 7.6pt;
    font-weight: 800;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    break-after: avoid;
  }

  .toc-doc {
    display: block;
    margin: 5pt 0 2pt;
    color: var(--teal-dark);
    font-size: 9.9pt;
    font-weight: 700;
  }

  .toc-sub {
    display: block;
    margin: 0 0 1.2pt 5mm;
    color: #40565c;
    font-size: 8.4pt;
    line-height: 1.45;
  }

  .doc {
    break-before: page;
    page-break-before: always;
  }

  .part-kicker {
    margin-bottom: 5pt;
    color: var(--teal);
    font-size: 7.8pt;
    font-weight: 800;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .part-source h2 {
    margin-top: 22pt;
    padding: 4pt 6pt;
    border: 0.6pt solid #d7e4e1;
    border-left: 2.6pt solid var(--teal);
    background: #f3f8f7;
    font-family: Consolas, "Cascadia Mono", monospace;
    font-size: 10.2pt;
  }

  .part-source pre {
    font-size: 6.75pt;
    line-height: 1.3;
    break-inside: auto;
  }

  .part-source table { font-size: 7.3pt; }
`;

const FULL_COVER = `
  <section class="cover">
    <div class="cover-card">
      <div class="cover-top">
        <div class="cover-mark">IMS</div>
        <div class="cover-badge">IT 233 · Final Project</div>
      </div>
      <div class="cover-main">
        <div class="cover-eyebrow">Object-Oriented Programming</div>
        <div class="cover-title">Inventory<br>Management System</div>
        <p class="cover-subtitle">Full Project Documentation</p>
        <p class="cover-desc">
          A complete web-based inventory system for a small store or warehouse,
          built with HTML, custom CSS, vanilla JavaScript ES modules, Node.js,
          Express, and SQLite. The report covers the design, database, OOP
          implementation, API, testing, and every submission requirement.
        </p>
      </div>
      <div class="cover-meta">
        <div><span>Developer</span><strong>Joshua B. Palamos</strong></div>
        <div><span>Course</span><strong>IT 233 — Object-Oriented Programming</strong></div>
        <div><span>School</span><strong>Eastern Visayas State University</strong></div>
        <div><span>Date</span><strong>December 2026</strong></div>
      </div>
    </div>
    <div class="cover-footnote">
      Includes the main report, OOP matrix, testing report, compliance checklist,
      demonstration guide, screenshots, and full source code listings.
    </div>
  </section>
`;

const GUIDE_COVER = `
  <section class="cover">
    <div class="cover-card">
      <div class="cover-top">
        <div class="cover-mark">IMS</div>
        <div class="cover-badge">Setup Guide · IT 233</div>
      </div>
      <div class="cover-main">
        <div class="cover-eyebrow">Operating Manual</div>
        <div class="cover-title">How to Run<br>the System</div>
        <p class="cover-subtitle">Step-by-Step Setup and Operating Guide</p>
        <p class="cover-desc">
          A start-to-finish guide for the Inventory Management System: install
          the tools, create the database, start the server, open the app, take a
          first tour, record stock movements, reset the sample data, and fix the
          most common problems. Every step includes the exact command and the
          result to expect.
        </p>
      </div>
      <div class="cover-meta">
        <div><span>Developer</span><strong>Joshua B. Palamos</strong></div>
        <div><span>Course</span><strong>IT 233 — Object-Oriented Programming</strong></div>
        <div><span>School</span><strong>Eastern Visayas State University</strong></div>
        <div><span>Date</span><strong>December 2026</strong></div>
      </div>
    </div>
    <div class="cover-footnote">
      Covers prerequisites, installation, database setup, first run, daily use,
      reset, optional verification, troubleshooting, and a first-run checklist.
    </div>
  </section>
`;

const COVER = GUIDE_MODE ? GUIDE_COVER : FULL_COVER;

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function decodeEntities(value) {
  const map = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    '#39': "'",
    nbsp: ' ',
    mdash: '—',
    ndash: '–',
    hellip: '…',
    rsquo: '’',
    lsquo: '‘',
    rdquo: '”',
    ldquo: '“',
  };
  return value.replace(/&([a-zA-Z#0-9]+);/g, (match, name) => map[name] ?? match);
}

function plainText(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
}

function slugify(text) {
  return (
    text
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

function linkDocuments(markdown) {
  const keysByFile = new Map(DOCUMENTS.map((doc) => [doc.file, doc.key]));
  return markdown.replace(
    /\]\((?:\.\/)?docs\/([A-Z-]+\.md)(?:#[^)]*)?\)/g,
    (match, file) => {
      const key = keysByFile.get(file);
      return key ? `](#doc-${key})` : match;
    }
  );
}

function renderDocument(doc) {
  const raw = fs.readFileSync(path.join(DOCS, doc.file), 'utf8');
  let html = marked.parse(linkDocuments(raw), {
    gfm: true,
    breaks: false,
  });

  // The PDF has one master table of contents, so drop the report's local one.
  html = html.replace(/<h2>\s*Table of contents\s*<\/h2>[\s\S]*?(?=<h2>)/i, '');
  html = html.replace(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
    '<pre class="mermaid">$1</pre>'
  );

  const used = new Map();
  const headings = [];
  html = html.replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (match, level, inner) => {
    const text = plainText(inner);
    let id = `${doc.key}--${slugify(text)}`;
    const seen = used.get(id) ?? 0;
    used.set(id, seen + 1);
    if (seen > 0) id = `${id}-${seen + 1}`;

    headings.push({
      level: Number(level),
      text,
      id,
      skipToc: /^IT 233\b/.test(text) || /^Table of contents$/i.test(text),
    });

    return `<h${level} id="${escapeHtml(id)}">${inner}</h${level}>`;
  });

  return { ...doc, html, headings };
}

function buildToc(documents) {
  let previousPart = '';
  const blocks = [];

  for (const doc of documents) {
    if (doc.part !== previousPart) {
      blocks.push(
        `<div class="toc-part">${escapeHtml(doc.part)} — ${escapeHtml(doc.partTitle)}</div>`
      );
      previousPart = doc.part;
    }

    blocks.push(
      `<a class="toc-doc" href="#doc-${escapeHtml(doc.key)}">${escapeHtml(doc.title)}</a>`
    );

    for (const heading of doc.headings) {
      if (heading.level !== 2 || heading.skipToc) continue;
      blocks.push(
        `<a class="toc-sub" href="#${escapeHtml(heading.id)}">${escapeHtml(heading.text)}</a>`
      );
    }
  }

  return blocks.join('\n');
}

function buildHtml(documents) {
  const toc = buildToc(documents);
  const sections = documents
    .map(
      (doc) => `
        <section class="doc part-${doc.key}" id="doc-${doc.key}">
          <div class="part-kicker">${escapeHtml(doc.part)} · ${escapeHtml(doc.partTitle)}</div>
          ${doc.html}
        </section>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="author" content="[Name, Section]">
  <meta name="description" content="${
    GUIDE_MODE
      ? 'IT 233 Object-Oriented Programming final project: step-by-step guide to running the Inventory Management System.'
      : 'IT 233 Object-Oriented Programming final project: full documentation for the Inventory Management System.'
  }">
  <base href="/">
  <title>${
    GUIDE_MODE
      ? 'How to Run the Inventory Management System — Step-by-Step Guide'
      : 'Inventory Management System — Full Project Documentation'
  }</title>
  <style>${CSS}</style>
</head>
<body>
  ${COVER}
  <section class="toc-page">
    <div class="part-kicker">Contents</div>
    <h1 class="toc-title">Table of Contents</h1>
    <nav class="toc">
      ${toc}
    </nav>
  </section>
  <main>
    ${sections}
  </main>

  <script src="/mermaid.min.js"></script>
  <script>
    (async () => {
      window.__mermaidErrors = [];

      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'base',
          fontFamily: '"Segoe UI", Arial, sans-serif',
          themeVariables: {
            background: '#ffffff',
            primaryColor: '#e6f3f0',
            primaryTextColor: '#173a36',
            primaryBorderColor: '#0f766e',
            secondaryColor: '#f2f8f6',
            tertiaryColor: '#ffffff',
            lineColor: '#53756f',
            textColor: '#223238',
            mainBkg: '#e6f3f0',
            nodeBorder: '#0f766e',
            clusterBkg: '#f7fbfa',
            clusterBorder: '#a9c9c3',
            edgeLabelBackground: '#ffffff',
            actorBkg: '#e6f3f0',
            actorBorder: '#0f766e',
            actorTextColor: '#173a36',
            signalColor: '#53756f',
            signalTextColor: '#223238',
            labelBoxBkgColor: '#e6f3f0',
            labelBoxBorderColor: '#0f766e',
            noteBkgColor: '#fff8e6',
            noteBorderColor: '#d9a441',
            noteTextColor: '#4a3a18',
          },
          flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
          class: { useMaxWidth: true },
          er: { useMaxWidth: true },
          sequence: { useMaxWidth: true, mirrorActors: false },
        });

        const blocks = [...document.querySelectorAll('pre.mermaid')];
        for (const [index, block] of blocks.entries()) {
          const source = block.textContent.trim();
          if (!source) continue;
          try {
            const { svg } = await mermaid.render('ims-diagram-' + index, source);
            block.innerHTML = svg;
          } catch (error) {
            window.__mermaidErrors.push(String(error && error.message ? error.message : error));
            block.textContent = 'Diagram could not be rendered: ' + error;
          }
        }
      } catch (error) {
        window.__mermaidErrors.push(String(error && error.message ? error.message : error));
      }

      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((image) =>
          image.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                image.onload = resolve;
                image.onerror = resolve;
              })
        )
      );

      window.__readyForPdf = true;
    })();
  </script>
</body>
</html>`;
}

function startServer(html) {
  const server = http.createServer((request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);

      if (pathname === '/build/documentation.html') {
        response.writeHead(200, { 'Content-Type': MIME['.html'] });
        response.end(html);
        return;
      }

      if (pathname === '/mermaid.min.js') {
        response.writeHead(200, { 'Content-Type': MIME['.js'] });
        response.end(fs.readFileSync(MERMAID_BUNDLE));
        return;
      }

      const relative = pathname.replace(/^\/+/, '');
      const filePath = path.resolve(DOCS, relative);
      if (!filePath.startsWith(DOCS + path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not found');
        return;
      }

      response.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
      });
      response.end(fs.readFileSync(filePath));
    } catch (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(String(error));
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(
      'Chrome or Edge was not found. Set CHROME_PATH to the browser executable and run again.'
    );
  }
  return found;
}

function launchChrome(chromePath, profileDir) {
  const child = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-extensions',
      '--hide-scrollbars',
      '--window-size=1440,1100',
      `--user-data-dir=${profileDir}`,
      '--remote-debugging-port=0',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  if (child.error) throw child.error;
  return child;
}

async function waitForPort(profileDir, timeoutMs = 30000) {
  const portFile = path.join(profileDir, 'DevToolsActivePort');
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    if (fs.existsSync(portFile)) {
      const [port] = fs.readFileSync(portFile, 'utf8').split(/\r?\n/);
      if (port) return Number(port);
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  throw new Error('Chrome did not open its debugging port in time.');
}

async function connectToPage(port) {
  const started = Date.now();
  while (Date.now() - started < 15000) {
    const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
    const page = targets.find((target) => target.type === 'page');
    if (page) return page;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('Chrome page target was not found.');
}

function createCdpClient(webSocketUrl) {
  const socket = new WebSocket(webSocketUrl);
  let nextId = 0;
  const pending = new Map();

  const opened = new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message));
    else entry.resolve(message.result);
  };

  const send = (method, params = {}, timeoutMs = 180000) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Chrome timed out while running ${method}.`));
      }, timeoutMs);

      pending.set(id, {
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });

      socket.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text ?? 'Page evaluation failed.');
    }
    return result.result.value;
  };

  return { socket, opened, send, evaluate };
}

async function waitFor(evaluate, expression, label, timeoutMs = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression).catch(() => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for ${label}.`);
}

async function printPdf(port, previewPort) {
  const page = await connectToPage(port);
  const cdp = createCdpClient(page.webSocketDebuggerUrl);
  await cdp.opened;

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1200,
      height: 1600,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:' + previewPort + '/build/documentation.html' });
    await waitFor(cdp.evaluate, 'document.readyState === "complete"', 'page load');
    try {
      await waitFor(cdp.evaluate, 'window.__readyForPdf === true', 'diagrams and images', 180000);
    } catch (error) {
      const diagnostics = await cdp.evaluate(`(() => ({
        ready: window.__readyForPdf,
        errors: window.__mermaidErrors,
        mermaidBlocks: document.querySelectorAll('pre.mermaid').length,
        mermaidSvgs: document.querySelectorAll('pre.mermaid svg').length,
        images: [...document.images].map((image) => ({
          src: image.getAttribute('src'),
          complete: image.complete,
          width: image.naturalWidth
        })),
        fonts: document.fonts.status,
        mermaidLoaded: typeof mermaid !== 'undefined'
      }))()`).catch((diagnosticError) => ({ diagnosticError: String(diagnosticError) }));
      console.error('Page diagnostics:', JSON.stringify(diagnostics, null, 2));
      throw error;
    }

    const mermaidErrors = await cdp.evaluate('window.__mermaidErrors || []');
    if (mermaidErrors.length) {
      console.warn(`Warning: ${mermaidErrors.length} Mermaid diagram(s) failed to render.`);
      for (const error of mermaidErrors) console.warn('  - ' + error);
    }

    const diagramCount = await cdp.evaluate('document.querySelectorAll("pre.mermaid svg").length');
    console.log(`Rendered diagrams: ${diagramCount}`);

    const footer = `
      <div style="width:100%; padding:0 15mm; font-family:'Segoe UI',Arial,sans-serif; font-size:7.5px; color:#6d7f85;">
        <table style="width:100%; border:0; border-collapse:collapse;">
          <tr>
            <td style="text-align:left;">Inventory Management System · ${
              GUIDE_MODE ? 'How to Run the System' : 'IT 233 Final Project'
            }</td>
            <td style="text-align:right;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></td>
          </tr>
        </table>
      </div>`;

    const result = await cdp.send('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: footer,
      marginTop: 0.71,
      marginBottom: 0.67,
      marginLeft: 0.59,
      marginRight: 0.59,
      generateDocumentOutline: true,
      scale: 1,
    });

    fs.writeFileSync(OUTPUT, Buffer.from(result.data, 'base64'));
  } finally {
    try { cdp.socket.close(); } catch {}
  }
}

async function main() {
  if (!fs.existsSync(MERMAID_BUNDLE)) {
    throw new Error('Mermaid is not installed. Run: npm install');
  }

  console.log('Reading documents...');
  const documents = DOCUMENTS.map(renderDocument);
  const html = buildHtml(documents);

  console.log('Starting local preview server...');
  const server = await startServer(html);
  const port = server.address().port;

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ims-pdf-'));
  const chromePath = findChrome();
  console.log('Using browser: ' + chromePath);

  let chrome;
  try {
    chrome = launchChrome(chromePath, profileDir);
    const debugPort = await waitForPort(profileDir);
    console.log('Printing PDF...');
    await printPdf(debugPort, port);

    const stats = fs.statSync(OUTPUT);
    console.log('');
    console.log('PDF created.');
    console.log('  File : ' + OUTPUT);
    console.log('  Size : ' + (stats.size / 1024 / 1024).toFixed(2) + ' MB');
  } finally {
    server.close();
    if (chrome && !chrome.killed) chrome.kill();
    await new Promise((resolve) => setTimeout(resolve, 700));
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((error) => {
  console.error('');
  console.error('PDF build failed: ' + error.message);
  process.exitCode = 1;
});
