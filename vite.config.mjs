import { readFile, stat } from 'node:fs/promises';
import { extname } from 'node:path';
import { resolve, sep } from 'node:path';
import { defineConfig } from 'vite';

const capturedSite = resolve('site');

function capturedAssets() {
  return {
    name: 'captured-site-assets',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const pathname = decodeURIComponent(url.pathname);
        if (!pathname.startsWith('/__cdn/') && !pathname.startsWith('/__cdn_/framerusercontent.com/images/') && !['/robots.txt', '/sitemap.xml'].includes(pathname)) return next();
        const localPath = pathname.startsWith('/__cdn_/framerusercontent.com/images/') ? pathname.replace('/__cdn_/', '/__cdn/') : pathname;
        let file = resolve(capturedSite, `.${localPath}`);
        if (!file.startsWith(capturedSite + sep)) { res.statusCode = 404; return res.end('Not found'); }
        try {
          let info = await stat(file).catch(() => null);
          // The compact archive keeps selected JPEG and PNG assets as WebP.
          if (!info?.isFile() && /\.(png|jpe?g)$/i.test(file)) {
            const alternate = `${file}.webp`;
            const alternateInfo = await stat(alternate).catch(() => null);
            if (alternateInfo?.isFile()) { file = alternate; info = alternateInfo; }
          }
          if (!info?.isFile()) { res.statusCode = 404; return res.end('Asset not captured.'); }
          let body = await readFile(file);
          if (extname(file) === '.framercms' && url.searchParams.has('range')) {
            const from = Buffer.from('https://framerusercontent.com/images/');
            const to = Buffer.from('/__cdn_/framerusercontent.com/images/');
            for (let i = body.indexOf(from); i !== -1; i = body.indexOf(from, i + from.length)) to.copy(body, i);
            const ranges = url.searchParams.get('range').split(',');
            if (ranges.length > 96 || body.length > 32 * 1024 * 1024) { res.statusCode = 416; return res.end('Invalid collection range.'); }
            const chunks = [];
            for (const range of ranges) {
              const match = /^(\d+)-(\d+)$/.exec(range);
              if (!match) { res.statusCode = 416; return res.end('Invalid collection range.'); }
              const start = Number(match[1]), end = Number(match[2]);
              if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end < start || end >= body.length) { res.statusCode = 416; return res.end('Invalid collection range.'); }
              chunks.push(body.subarray(start, end + 1));
            }
            body = Buffer.concat(chunks);
          }
          const mime = { '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.framercms': 'application/octet-stream' };
          res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
          res.end(body);
        } catch { res.statusCode = 404; res.end('Asset not captured.'); }
      });
    },
  };
}

export default defineConfig({ plugins: [capturedAssets()] });
