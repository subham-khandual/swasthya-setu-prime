#!/usr/bin/env node
/**
 * Generates frontend/public/sitemap.xml for a live deployment domain.
 * Usage: SITE_URL=https://yourdomain.com node scripts/generate-sitemap.js
 */
const fs = require('node:fs');
const path = require('node:path');

const rawUrl = (process.env.SITE_URL || process.argv[2] || '').trim().replace(/\/+$/, '');
if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
  console.error('Error: Provide a live SITE_URL (e.g. SITE_URL=https://swasthyasetu.in node scripts/generate-sitemap.js)');
  process.exit(1);
}

const today = new Date().toISOString().split('T')[0];
const routes = [
  { path: '/', priority: '1.0' },
  { path: '/dashboard', priority: '0.9' },
  { path: '/services', priority: '0.9' },
  { path: '/find-doctors', priority: '0.9' },
  { path: '/doctors', priority: '0.9' },
  { path: '/medical-spa', priority: '0.9' },
  { path: '/physiotherapy', priority: '0.9' },
  { path: '/ayursetu', priority: '0.9' },
  { path: '/ayursetu-medicines', priority: '0.9' },
  { path: '/medicine-stores', priority: '0.8' },
  { path: '/medicines-info', priority: '0.8' },
  { path: '/blood-bank-info', priority: '0.8' },
  { path: '/blood-donate-receive', priority: '0.8' },
  { path: '/blood-test', priority: '0.8' },
  { path: '/hospitals', priority: '0.8' },
  { path: '/nutrition', priority: '0.7' },
  { path: '/ambulance', priority: '0.8' },
  { path: '/about-us', priority: '0.7' },
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map(
    (r) => `  <url>\n    <loc>${rawUrl}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

const outPath = path.resolve(__dirname, '../frontend/public/sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated ${outPath} with ${routes.length} URLs for ${rawUrl}`);
