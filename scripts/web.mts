import { build, createServer, type InlineConfig } from "vite";
import {
  mkdtempSync,
  readdirSync,
  cpSync,
  rmSync,
  existsSync,
  watch,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";

// Stage only browser assets. The repository also contains server code and local data.
const root = mkdtempSync(join(tmpdir(), "ims-web-"));
const pages = readdirSync(".").filter((name) => name.endsWith(".html"));
const files = [
  ...pages,
  "css",
  "js",
  "icons",
  "manifest.json",
  "service-worker.js",
];
function copy(file: string) {
  const target = join(
    root,
    /^(js|icons|manifest.json|service-worker.js)(\/|$)/.test(file)
      ? "public"
      : "",
    file,
  );
  if (existsSync(file)) cpSync(file, target, { recursive: true });
  else rmSync(target, { force: true, recursive: true });
}
process.on("exit", () => rmSync(root, { recursive: true, force: true }));
files.forEach(copy);
const host = process.env.CODEX_PREVIEW_HOST;
const config: InlineConfig = {
  root,
  configFile: false,
  envFile: false,
  appType: "mpa",
  server: {
    host: host ? "0.0.0.0" : "127.0.0.1",
    allowedHosts: host ? [host] : [],
    strictPort: true,
    port: Number(process.env.IMS_WEB_PORT || 3001),
    fs: { allow: [root] },
    proxy: {
      "/api": {
        target: "http://127.0.0.1:" + (process.env.IMS_API_PORT || 3002),
        xfwd: true,
      },
    },
  },
  plugins: [
    {
      name: "ims-classic-scripts",
      apply: "build",
      transformIndexHtml: {
        order: "pre",
        handler: (html) =>
          html.replace(/(<script\b[^>]*?\bsrc=["'])js\//gi, "$1/js/"),
      },
    },
    {
      name: "ims-legacy-paths",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === "/app" || req.url === "/app/") {
            res.writeHead(302, { Location: "/app/login.html" });
            res.end();
            return;
          }
          req.url = req.url?.replace(/^\/app\//, "/");
          next();
        });
      },
    },
  ],
  build: {
    outDir: resolve("dist"),
    emptyOutDir: true,
    rollupOptions: { input: pages.map((page) => join(root, page)) },
  },
};
if (process.argv.includes("--build")) await build(config);
else {
  const server = await createServer(config);
  await server.listen();
  server.printUrls();
  process.send?.(server.resolvedUrls?.local[0]);
  for (const file of files) {
    const directory = ["css", "js", "icons"].includes(file);
    watch(file, { recursive: directory }, (_, name) => {
      const path =
        directory && name ? file + "/" + name.replaceAll("\\", "/") : file;
      copy(path);
      if (!path.endsWith(".css")) server.ws.send({ type: "full-reload" });
    });
  }
}
