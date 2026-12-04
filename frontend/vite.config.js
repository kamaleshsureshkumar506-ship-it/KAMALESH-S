import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function apiDevPlugin() {
  return {
    name: 'api-dev-server',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/api/admin/')) {
          return next();
        }

        const url = new URL(req.url, `http://${req.headers.host}`);
        const pathname = url.pathname;

        const adminRoutes = {
          '/api/admin/login': 'login.js',
          '/api/admin/auth-check': 'auth-check.js',
          '/api/admin/logout': 'logout.js',
          '/api/admin/poems': 'poems.js',
          '/api/admin/categories': 'categories.js',
        };

        const routeFile = adminRoutes[pathname];
        const handlerModule = routeFile
          ? await import(/* @vite-ignore */ pathToFileURL(path.resolve(__dirname, '..', 'backend', 'api', 'admin', routeFile)).href)
          : null;

        if (!handlerModule || !handlerModule.default) {
          return next();
        }

        let body = '';
        req.on('data', (chunk) => { body += chunk; });
        req.on('end', async () => {
          try {
            req.body = body ? JSON.parse(body) : {};
          } catch {
            req.body = body;
          }
          req.query = Object.fromEntries(url.searchParams.entries());

          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (data) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
            return res;
          };

          try {
            await handlerModule.default(req, res);
          } catch (err) {
            console.error('API Dev error:', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message }));
          }
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDevPlugin()],
  server: {
    allowedHosts: true,
    fs: {
      allow: ['..'],
    },
  },
  preview: {
    allowedHosts: true,
  },
  build: {
    // Disable source maps in production to prevent source code exposure
    sourcemap: false,
  },
})
