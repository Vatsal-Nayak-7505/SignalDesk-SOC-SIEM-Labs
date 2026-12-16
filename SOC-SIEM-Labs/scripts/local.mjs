import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { openDatabase } from './database.mjs';
import './build.mjs';

const { default: worker } = await import('../dist/server/index.js');
mkdirSync('data', { recursive: true });
const DB = openDatabase('data/practice.sqlite');
const host = '127.0.0.1';
const port = 8787;
const origin = 'http://' + host + ':' + port;

createServer(async (req, res) => {
  try {
    if (req.headers.host !== host + ':' + port || !/^\/(?!\/)/.test(req.url)) {
      return res.writeHead(403).end();
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 900000) return res.writeHead(413).end();
      chunks.push(chunk);
    }
    // Local single-user mode. Never forward an identity supplied by a browser.
    const headers = new Headers({'oai-authenticated-user-id': 'local-student'});
    for (const key of ['origin', 'content-type']) {
      if (req.headers[key]) headers.set(key, req.headers[key]);
    }
    const request = new Request(origin + req.url, {
      method: req.method, headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks)
    });
    const response = await worker.fetch(request, { DB });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(500).end('Local request failed');
  }
}).listen(port, host, () => console.log('SignalDesk running at ' + origin));
