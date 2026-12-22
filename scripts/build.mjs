import { cp, lstat, mkdir, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { home, privacy } from '../src/render.mjs';
import { venue } from '../src/data.mjs';

export const project = fileURLToPath(new URL('../', import.meta.url));
export const dist = join(project, 'dist');

function siteOrigin(env) {
  const preview = env.VERCEL_ENV === 'preview' && env.VERCEL_URL;
  const value = preview ? `https://${env.VERCEL_URL}` : env.SITE_URL || (env.VERCEL_URL && `https://${env.VERCEL_URL}`);
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || !url.hostname.includes('.') || url.username || url.password
      || url.search || url.hash || url.pathname !== '/' || url.hostname === '127.0.0.1') {
    throw new Error('SITE_URL deve ser uma origem HTTPS pública, sem caminho, credenciais ou parâmetros.');
  }
  return url.origin;
}

function mapEmbed(value) {
  if (!value) return '';
  const url = new URL(value);
  if (url.origin !== 'https://www.google.com' || url.pathname !== '/maps/embed' || !url.searchParams.has('pb')) {
    throw new Error('MAP_EMBED_URL deve ser o código oficial de incorporação da ficha, com o parâmetro pb.');
  }
  return url.href;
}

export async function build(env = process.env) {
  const origin = siteOrigin(env);
  const embed = mapEmbed(env.MAP_EMBED_URL ?? venue.mapEmbed);
  const legalText = await readFile(join(project, 'src/privacidade.txt'), 'utf8');
  const pages = [['index.html', home(origin, embed)], ['politica-de-privacidade.html', privacy(origin, legalText)]];
  for (const [, html] of pages) {
    const assets = html.matchAll(/(?:src|srcset|href)="(\/(?:images|fonts)\/[^"]+)"/g);
    for (const [, asset] of assets) {
      if (!(await stat(join(project, 'public', asset))).isFile()) throw new Error(`Recurso inválido: ${asset}`);
    }
  }
  await stat(join(project, 'public/og-espaco-liz.png'));
  const existing = await lstat(dist).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (existing) {
    const resolved = await realpath(dist);
    if (existing.isSymbolicLink() || basename(resolved) !== 'dist' || dirname(resolved) !== await realpath(project)) {
      throw new Error('O destino da compilação precisa estar dentro deste projeto.');
    }
    await rm(dist, { recursive: true });
  }
  await mkdir(dist);
  await cp(join(project, 'public'), dist, { recursive: true });
  for (const asset of ['styles.css', 'main.mjs', 'data.mjs', 'booking.mjs']) {
    await cp(join(project, 'src', asset), join(dist, asset));
  }
  for (const [name, html] of pages) await writeFile(join(dist, name), html);
  await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nDisallow:\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await build();
  console.log('Build gravado em dist/.');
}
