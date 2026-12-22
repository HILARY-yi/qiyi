import "dotenv/config";
import path from "node:path";
import express from "express";
import apiHandler from "./server/handler";

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.disable("x-powered-by");

// 将 /api/* 请求桥接到与 Netlify Functions 共用的 Fetch API 处理器
app.use(async (req, res, next) => {
  if (req.path !== "/api" && !req.path.startsWith("/api/")) {
    next();
    return;
  }

  try {
    const host = req.headers.host || `localhost:${PORT}`;
    const forwardedProto = req.headers["x-forwarded-proto"];
    const proto =
      (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto)
        ?.split(",")[0]
        ?.trim() || "http";
    const requestUrl = `${proto}://${host}${req.originalUrl}`;

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const item of value) headers.append(key, item);
      } else {
        headers.set(key, value);
      }
    }

    const method = (req.method || "GET").toUpperCase();
    let body: BodyInit | undefined;
    if (method !== "GET" && method !== "HEAD") {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks);
      body = raw.length > 0 ? raw : undefined;
    }

    const response = await apiHandler(new Request(requestUrl, { method, headers, body }));

    res.status(response.status);
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === "set-cookie") return;
      res.setHeader(key, value);
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`栖忆 server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
