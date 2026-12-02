import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import sirv from 'sirv';
import type { Plugin, ResolvedConfig } from 'vite';
import { assetPath } from './src/content/folders';

function scan(root: string) {
  const paths: string[] = [];
  const files = new Map<string, string>();
  function visit(relative: string) {
    if (relative) paths.push(relative.normalize('NFC') + '/');
    for (const entry of readdirSync(join(root, relative), { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const child = relative ? relative + '/' + entry.name : entry.name;
      if (entry.isDirectory()) visit(child);
      if (entry.isFile()) {
        const name = child.normalize('NFC');
        paths.push(name);
        files.set(assetPath(name), child);
      }
    }
  }
  visit('');
  return { paths, files };
}

export function vaultFiles(root: string): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'dev-docs-files',
    configResolved(value) { config = value; },
    configureServer(server) {
      let index = scan(root);
      server.watcher.add(root);
      let reload: ReturnType<typeof setTimeout>;
      server.watcher.on('all', (_event, changed) => {
        const parts = relative(root, changed).normalize('NFC').split(/[\\/]/);
        if (parts.some(part => part.startsWith('.'))) return;
        clearTimeout(reload);
        reload = setTimeout(() => server.ws.send({ type: 'full-reload' }), 120);
      });
      server.httpServer?.once('close', () => clearTimeout(reload));
      const send = sirv(root, { dev: true, extensions: [], etag: true });
      server.middlewares.use(config.base + 'vault-data', (req, res) => {
        let path: string;
        try { path = decodeURIComponent((req.url ?? '').split('?')[0]); }
        catch { res.writeHead(400).end(); return; }
        if (path === '/index.json') {
          index = scan(root);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(JSON.stringify(index.paths));
          return;
        }
        const file = path.startsWith('/files/') && index.files.get(path.slice('/files/'.length));
        if (!file) { res.writeHead(404).end(); return; }
        if (/\.html?$/i.test(file)) res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        req.url = '/' + file.split('/').map(encodeURIComponent).join('/');
        send(req, res);
      });
    },
    writeBundle(options) {
      const output = resolve(options.dir ?? config.build.outDir, 'vault-data');
      const index = scan(root);
      mkdirSync(output, { recursive: true });
      for (const [name, file] of index.files) {
        const target = join(output, 'files', name);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(join(root, file), target);
      }
      writeFileSync(join(output, 'index.json'), JSON.stringify(index.paths));
    },
  };
}
