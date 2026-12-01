// Run with: npm run docs:source
// Rebuilds docs/SOURCE-LISTINGS.md from the project source files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'docs', 'SOURCE-LISTINGS.md');

// Directories that are generated, installed, or private runtime data.
const SKIP_DIRECTORIES = new Set(['node_modules', '.git', 'docs', 'database']);
const SKIP_FILES = new Set(['package-lock.json', 'inventory.db', 'inventory.db-shm', 'inventory.db-wal']);

const INCLUDE_DATABASE = [
  'database/schema.sql',
  'database/seed.sql',
  'database/setup.js',
  'database/SETUP.md'
];

const LANGUAGE_BY_EXTENSION = {
  '.js': 'javascript',
  '.mjs': 'javascript',
  '.css': 'css',
  '.html': 'html',
  '.sql': 'sql',
  '.json': 'json',
  '.md': 'markdown',
  '.example': 'bash',
  '.gitignore': 'text'
};

function walk(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!SKIP_DIRECTORIES.has(entry.name)) files.push(...walk(absolute));
      continue;
    }

    if (SKIP_FILES.has(entry.name)) continue;
    files.push(absolute);
  }

  return files;
}

function languageFor(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (LANGUAGE_BY_EXTENSION[extension]) return LANGUAGE_BY_EXTENSION[extension];
  if (path.basename(filePath) === '.gitignore') return 'text';
  return 'text';
}

function fenceFor(content) {
  // Use a longer fence than any backtick run inside the file.
  const longest = Math.max(3, ...(content.match(/`+/g) ?? []).map((run) => run.length));
  return '`'.repeat(longest + 1);
}

// Walk the code folders. The database folder is added explicitly so that the
// generated SQLite files and WAL files never appear in the document.
const sourceFiles = [
  path.join(ROOT, 'package.json'),
  path.join(ROOT, '.env.example'),
  path.join(ROOT, '.gitignore'),
  path.join(ROOT, 'index.html'),
  ...walk(path.join(ROOT, 'css')),
  ...INCLUDE_DATABASE.map((file) => path.join(ROOT, file)),
  ...walk(path.join(ROOT, 'server')),
  ...walk(path.join(ROOT, 'js')),
  ...walk(path.join(ROOT, 'scripts'))
];

const missing = sourceFiles.filter((file) => !fs.existsSync(file));
if (missing.length > 0) {
  console.error('[docs:source] Missing files:');
  for (const file of missing) console.error(`  - ${path.relative(ROOT, file)}`);
  process.exit(1);
}

const sections = [];
let totalLines = 0;

for (const absolute of sourceFiles) {
  const relative = path.relative(ROOT, absolute).replaceAll('\\', '/');
  const content = fs.readFileSync(absolute, 'utf8').replace(/\r\n/g, '\n');
  const lines = content.split('\n').length;
  totalLines += lines;

  const fence = fenceFor(content);
  sections.push(
    [
      `## \`${relative}\``,
      '',
      `${lines} line(s).`,
      '',
      `${fence}${languageFor(absolute)}`,
      content.replace(/\n$/, ''),
      fence,
      ''
    ].join('\n')
  );
}

const header = [
  '# Source Code Listings',
  '',
  '**IT 233 Object-Oriented Programming Final Project**  ',
  '**Inventory Management System**  ',
  '**Developer:** Joshua B. Palamos',
  '',
  '> This file is generated automatically. Rebuild it with `npm run docs:source` after changing source code.',
  '',
  `Generated from **${sourceFiles.length} files** (${totalLines.toLocaleString('en-US')} lines).`,
  '',
  '## Files in this listing',
  '',
  ...sourceFiles.map((file) => {
    const relative = path.relative(ROOT, file).replaceAll('\\', '/');
    return `- \`${relative}\``;
  }),
  '',
  '---',
  ''
].join('\n');

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, `${header}\n${sections.join('\n')}`, 'utf8');

console.log('Source listings generated.');
console.log(`  File  : ${OUTPUT}`);
console.log(`  Files : ${sourceFiles.length}`);
console.log(`  Lines : ${totalLines}`);
