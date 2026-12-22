import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { dist } from './build.mjs';

const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.txt', 'text/plain; charset=utf-8'],
  ['.jpg', 'image/jpeg'], ['.png', 'image/png'], ['.woff2', 'font/woff2'],
]);

export function serve(port = Number(process.env.PORT || 4173)) {
  const server = createServer(async (request, response) => {
    response.setHeader('X-Robots-Tag', 'noindex, nofollow');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const route = pathname === '/' ? '/index.html' : pathname.replace(/^\/politica-de-privacidade\/?$/, '/politica-de-privacidade.html');
      const file = resolve(dist, `.${route}`);
      const type = mime.get(extname(file));
      if (!file.startsWith(dist + sep) || !type) throw new Error('Not found');
      const content = await readFile(file);
      response.writeHead(200, { 'Content-Type': type, 'Content-Length': content.byteLength });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Página ou arquivo não encontrado.');
    }
  });
  return server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) serve();
