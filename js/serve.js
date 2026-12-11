const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT || 4173);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function respondError(response, status, size) {
  const headers = {};
  if (size !== undefined) headers["Content-Range"] = `bytes */${size}`;
  response.writeHead(status, headers);
  response.end();
}

http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    respondError(response, 400);
    return;
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const filePath = path.resolve(root, relativePath);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    respondError(response, 403);
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      respondError(response, 404);
      return;
    }

    const headers = {
      "Accept-Ranges": "bytes",
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    };
    const range = request.headers.range;
    let start = 0;
    let end = stats.size - 1;
    let status = 200;

    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        respondError(response, 416, stats.size);
        return;
      }

      start = match[1] ? Number(match[1]) : Math.max(0, stats.size - Number(match[2]));
      end = match[2] ? Math.min(Number(match[2]), stats.size - 1) : stats.size - 1;
      if (start > end || start >= stats.size) {
        respondError(response, 416, stats.size);
        return;
      }

      status = 206;
      headers["Content-Range"] = `bytes ${start}-${end}/${stats.size}`;
    }

    headers["Content-Length"] = end - start + 1;
    response.writeHead(status, headers);
    if (request.method === "HEAD") {
      response.end();
      return;
    }

    const stream = fs.createReadStream(filePath, { start, end });
    stream.on("error", () => response.destroy());
    stream.pipe(response);
  });
}).listen(port, "127.0.0.1", () => {
  console.log(`FLUXNEWS is available at http://127.0.0.1:${port}/`);
});
