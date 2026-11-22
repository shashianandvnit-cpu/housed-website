/**
 * astro-geoready — make an Astro site GEO-ready at build time.
 *
 * Generates the text scaffolding AI engines use to discover and understand a
 * site, straight from the route list Astro already knows — no HTTP, no crawl:
 *
 *   /llms.txt                 Markdown index of your pages, grouped by section
 *   /.well-known/ai.txt       AI crawler welcome file
 *   /ai/summary.json          machine-readable site summary
 *   /ai/faq.json              curated FAQ (when `faqs` is provided)
 *   /ai/service.json          service/offer descriptor (when `service` is provided)
 *

 * LOCAL CHANGES to the upstream file (Housed, Oct 2026), each small:
 *   1. `titles` option: map of pathname -> link title for llms.txt (upstream only humanizes slugs).
 *   2. Links follow Astro's `trailingSlash` setting (upstream always appends "/", which would 301 on this site).
 *   3. The upstream promotional footer line in llms.txt is removed.
 *   4. The home page is listed first in each section.
 *   6. `email` option: contact email in ai/summary.json.
 *   5. `details` option: markdown appended to llms.txt and also served as /llms-full.txt; service.json carries `capabilities`.
 *   7. `fullDetails` option (string, or async function of the output directory): when set, llms-full.txt carries it instead of `details`, so the two files differ.
 *   8. `properties` option: array carried in ai/summary.json; pages_count leaves out the 404 page.
 *
 * 9. `lead` option (string): markdown placed right after the description and before the page list, in llms.txt and llms-full.txt (the two property entity blocks, 22 Nov 2026).
 *
 * Existing files are never overwritten (your hand-curated llms.txt wins);
 * pass `overwrite: true` to regenerate on every build.
 *
 * Companion to the GEO Optimizer audit engine — the same files this
 * integration emits are the ones `geo audit` scores under llms.txt (18 pts)
 * and AI Discovery (6 pts). https://github.com/Auriti-Labs/geo-optimizer-skill
 */

import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/** Title-case a slug segment: "getting-started" → "Getting Started". */
function humanize(segment) {
  if (!segment) return '';
  return segment
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** Number of real pages: the 404 and 500 pages are not counted. */
function countPages(pages) {
  return pages.filter(({ pathname }) => { const c = pathname.replace(/^\/+|\/+$/g, ''); return !(c.startsWith('404') || c.startsWith('500')); }).length;
}

/** Group page pathnames by their first path segment. */
function groupPages(pages, maxPerSection, titles = {}) {
  const sections = new Map();
  for (const { pathname } of pages) {
    const clean = pathname.replace(/^\/+|\/+$/g, '');
    if (clean.startsWith('404') || clean.startsWith('500')) continue;
    const segments = clean.split('/').filter(Boolean);
    const section = segments.length > 1 ? humanize(segments[0]) : 'Pages';
    const title = titles[clean] ?? (humanize(segments[segments.length - 1] || 'Home') || 'Home');
    if (!sections.has(section)) sections.set(section, []);
    const entries = sections.get(section);
    if (entries.length < maxPerSection) entries.push({ title, pathname: clean });
  }
  // "Pages" (root-level) first, then alphabetical.
  for (const entries of sections.values()) entries.sort((x, y) => (x.pathname === '' ? -1 : y.pathname === '' ? 1 : 0)); // 4. Home first
  return [...sections.entries()].sort(([a], [b]) =>
    a === 'Pages' ? -1 : b === 'Pages' ? 1 : a.localeCompare(b),
  );
}

function buildLlmsTxt({ siteName, description, siteUrl, pages, maxPerSection, titles, trailingSlash, details, lead }) {
  const lines = [`# ${siteName}`, ''];
  if (description) lines.push(`> ${description}`, '');
  if (lead) lines.push(lead.trim(), ''); // local change 9: entity blocks (one per property) come before the page list
  for (const [section, entries] of groupPages(pages, maxPerSection, titles)) {
    lines.push(`## ${section}`, '');
    for (const { title, pathname } of entries) {
      const url = pathname ? `${siteUrl}/${pathname}${trailingSlash === 'never' ? '' : '/'}` : `${siteUrl}/`;
      lines.push(`- [${title}](${url})`);
    }
    lines.push('');
  }
  if (details) lines.push(details.trim(), '');
  return lines.join('\n').replace(/\n+$/, '') + '\n';
}

function buildAiTxt({ siteName, siteUrl }) {
  return [
    `# ai.txt — AI crawler guidance for ${siteName}`,
    `# Spec: https://site.spawning.ai/spawning-ai-txt`,
    '',
    'User-Agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    `LLMs: ${siteUrl}/llms.txt`,
    '',
  ].join('\n');
}

function buildSummaryJson({ siteName, description, siteUrl, pages, email, properties }) {
  return JSON.stringify(
    {
      name: siteName,
      description: description || undefined,
      url: siteUrl,
      email: email || undefined,
      pages_count: countPages(pages),
      properties: properties && properties.length ? properties : undefined,
      llms_txt: `${siteUrl}/llms.txt`,
      generated_by: 'astro-geoready',
      generated_at: new Date().toISOString(),
    },
    null,
    2,
  ) + '\n';
}

/** Machine-readable FAQ for AI answer engines, from the curated `faqs` option. */
function buildFaqJson({ siteName, siteUrl, faqs }) {
  return JSON.stringify(
    {
      name: `${siteName} — FAQ`,
      url: siteUrl,
      questions: faqs.map(({ q, a }) => ({ question: q, answer: a })),
      generated_by: 'astro-geoready',
      generated_at: new Date().toISOString(),
    },
    null,
    2,
  ) + '\n';
}

/** Machine-readable service/offer descriptor for AI answer engines. */
function buildServiceJson({ siteName, description, siteUrl, service }) {
  return JSON.stringify(
    {
      name: siteName,
      description: description || undefined,
      url: siteUrl,
      service_type: service.type || undefined,
      provider: service.provider || undefined,
      offers: service.offers || undefined,
      features: service.features || undefined,
      capabilities: service.capabilities || service.features || undefined,
      generated_by: 'astro-geoready',
      generated_at: new Date().toISOString(),
    },
    null,
    2,
  ) + '\n';
}

/**
 * @param {object} [options]
 * @param {string} [options.siteName]      Site name for headers (default: site hostname).
 * @param {string} [options.description]   One-line description for llms.txt and summary.json.
 * @param {boolean} [options.llmsTxt]      Generate /llms.txt (default true).
 * @param {boolean} [options.aiDiscovery]  Generate /.well-known/ai.txt and /ai/summary.json (default true).
 * @param {boolean} [options.overwrite]    Overwrite files that already exist (default false).
 * @param {number}  [options.maxPerSection] Max links per llms.txt section (default 20).
 * @param {Array<{q: string, a: string}>} [options.faqs] Curated FAQ — emits /ai/faq.json when non-empty.
 * @param {object} [options.service] Service/offer descriptor — emits /ai/service.json when set.
 * @returns {import('astro').AstroIntegration}
 */
export default function geoReady(options = {}) {
  const {
    siteName,
    description = '',
    llmsTxt = true,
    aiDiscovery = true,
    overwrite = false,
    maxPerSection = 20,
    faqs = [],
    service = null,
    details = '',
    lead = '',
    fullDetails = null,
    properties = [],
    email = '',
    titles = {},
  } = options;

  let siteUrl = '';
  let trailingSlash = 'ignore';

  async function emit(dirPath, relative, content, logger) {
    const target = path.join(dirPath, relative);
    if (!overwrite && existsSync(target)) {
      logger.info(`${relative} already exists — skipped (set overwrite: true to regenerate)`);
      return;
    }
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content, 'utf-8');
    logger.info(`generated ${relative}`);
  }

  return {
    name: 'astro-geoready',
    hooks: {
      'astro:config:done': ({ config }) => {
        siteUrl = (config.site || '').replace(/\/+$/, '');
        trailingSlash = config.trailingSlash;
      },
      'astro:build:done': async ({ pages, dir, logger }) => {
        if (!siteUrl) {
          logger.warn('`site` is not set in astro.config — skipping (absolute URLs are required)');
          return;
        }
        const dirPath = fileURLToPath(dir);
        const name = siteName || new URL(siteUrl).hostname;
        const ctx = { siteName: name, description, siteUrl, pages, maxPerSection, faqs, service, titles, trailingSlash, details, lead, email, properties };

        if (llmsTxt) {
          const body = buildLlmsTxt(ctx);
          await emit(dirPath, 'llms.txt', body, logger);
          if (details || fullDetails) {
            const full = fullDetails ? await (typeof fullDetails === 'function' ? fullDetails(dirPath) : fullDetails) : details;
            await emit(dirPath, 'llms-full.txt', fullDetails ? buildLlmsTxt({ ...ctx, details: full }) : body, logger);
          }
        }
        if (aiDiscovery) {
          await emit(dirPath, path.join('.well-known', 'ai.txt'), buildAiTxt(ctx), logger);
          await emit(dirPath, path.join('ai', 'summary.json'), buildSummaryJson(ctx), logger);
          if (faqs.length) await emit(dirPath, path.join('ai', 'faq.json'), buildFaqJson(ctx), logger);
          if (service) await emit(dirPath, path.join('ai', 'service.json'), buildServiceJson(ctx), logger);
        }
      },
    },
  };
}
