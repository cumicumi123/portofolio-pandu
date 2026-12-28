// Server statis kecil untuk menguji hasil `next build` (folder out/).
// Jalankan: npm run build && npm run serve
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.cwd(), "out");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

if (!existsSync(root)) {
  console.error("Folder out/ belum ada. Jalankan `npm run build` dulu.");
  process.exit(1);
}

const server = createServer((req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    const pathname = decodeURIComponent(url.pathname);
    let file = normalize(join(root, pathname));

    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    if (existsSync(file) && statSync(file).isDirectory()) {
      file = join(file, "index.html");
    } else if (!existsSync(file) && existsSync(`${file}.html`)) {
      file = `${file}.html`;
    }

    // Workaround untuk `next build` di Windows: file prefetch segmen rute dinamis
    // (mis. __next.proyek.$d$slug.__PAGE__.txt) tertulis sebagai folder bertingkat.
    if (!existsSync(file)) {
      const name = file.slice(file.lastIndexOf(sep) + 1);
      const parts = name.split(".");
      if (name.startsWith("__next.") && name.endsWith(".txt") && parts.length > 3) {
        const dir = file.slice(0, file.lastIndexOf(sep));
        const nested = join(
          dir,
          `${parts[0]}.${parts[1]}`,
          ...parts.slice(2, -2),
          `${parts.at(-2)}.${parts.at(-1)}`,
        );
        if (existsSync(nested) && statSync(nested).isFile()) file = nested;
      }
    }

    if (!existsSync(file) || !statSync(file).isFile()) {
      const notFound = join(root, "404.html");
      res.writeHead(404, { "Content-Type": types[".html"] });
      if (existsSync(notFound)) createReadStream(notFound).pipe(res);
      else res.end("Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": types[extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  }
});

server.listen(port, host, () => {
  console.log(`Serving out/ at http://${host}:${port}`);
});
