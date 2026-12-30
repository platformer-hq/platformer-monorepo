import { createHash } from 'node:crypto';
import { isAbsolute, parse } from 'node:path';
import type { Plugin } from 'vite';

import { bundleScript } from './bundleScript.js';

export interface ScriptUrlPluginOptions {
  /**
   * Root-relative URL the dev server uses to serve the bundled scripts. Has no effect in
   * build mode.
   * @default "/__script-url"
   */
  assetsBaseUrl?: string;
}

/**
 * Query parameter marking an import as one this plugin should handle.
 */
const QUERY_PARAM = 'script-url';

/**
 * Vite plugin turning `?script-url` imports into the URL of the imported script, bundled with
 * its dependencies into a standalone minified IIFE (see `bundleScript`). The result is meant
 * for a classic `<script src>` running outside the app's bundle, e.g. before it loads:
 *
 * ```ts
 * import bodyOpenScriptUrl from './scripts/body-open.ts?script-url';
 *
 * useHead({ script: [{ src: bodyOpenScriptUrl, tagPosition: 'bodyOpen' }] });
 * ```
 *
 * In build mode the script is emitted as an asset, so its file name carries a content hash.
 * The dev server bundles it on every request instead, so changes apply on reload.
 */
export function scriptUrlPlugin(options: ScriptUrlPluginOptions = {}): Plugin {
  const { assetsBaseUrl = '/__script-url' } = options;

  if (!assetsBaseUrl.startsWith('/') || assetsBaseUrl.endsWith('/')) {
    throw new Error('"assetsBaseUrl" must start with "/" and must not end with it');
  }

  // Dev-only registry mapping an opaque token to the script it stands for. Serving scripts by
  // token instead of by path keeps arbitrary filesystem paths out of the dev server's URL
  // space.
  const devScripts = new Map<string, string>();

  // Build-only cache of Rollup reference ids, so importing the same script from several
  // modules emits it once.
  let emitted = new Map<string, string>();
  let isBuild = false;
  let base = '/';

  /**
   * @returns The script path of an id this plugin is responsible for, or `undefined`.
   */
  function parseId(id: string): string | undefined {
    const queryIndex = id.indexOf('?');
    if (queryIndex < 0) {
      return;
    }
    const path = id.slice(0, queryIndex);
    if (!isAbsolute(path)) {
      return;
    }
    return new URLSearchParams(id.slice(queryIndex + 1)).has(QUERY_PARAM) ? path : undefined;
  }

  return {
    buildStart() {
      emitted = new Map();
    },
    configResolved(config) {
      isBuild = config.command === 'build';
      base = config.base;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // This middleware is mounted before Vite's own base middleware, so the request path
        // may still carry the configured base. Accept it with and without the base.
        const { pathname } = new URL(req.url || '/', 'http://localhost');
        const prefix = [`${base.replace(/\/$/, '')}${assetsBaseUrl}`, assetsBaseUrl]
          .find(candidate => pathname.startsWith(`${candidate}/`));
        if (!prefix) {
          return next();
        }

        const token = pathname.slice(prefix.length + 1).split('/')[0];
        const path = token ? devScripts.get(token) : undefined;
        if (!path) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }

        bundleScript(path)
          .then(({ code }) => {
            res.writeHead(200, {
              'Cache-Control': 'no-cache',
              'Content-Type': 'text/javascript; charset=utf-8',
            });
            res.end(code);
          })
          .catch((error: unknown) => {
            server.config.logger.error(
              `[script-url] Failed to bundle "${path}": ${
                error instanceof Error ? error.message : String(error)
              }`,
            );
            res.statusCode = 500;
            res.end('Internal server error');
          });
      });
    },
    load: {
      // Spares the call for every module without the query parameter; `parseId` has the final say.
      filter: { id: new RegExp(`[?&]${QUERY_PARAM}(?:[=&]|$)`) },
      async handler(id) {
        const path = parseId(id);
        if (!path) {
          return;
        }
        const { name } = parse(path);

        if (!isBuild) {
          const token = createHash('sha256').update(path).digest('hex').slice(0, 16);
          devScripts.set(token, path);
          return `export default ${JSON.stringify(`${assetsBaseUrl}/${token}/${name}.js`)};`;
        }

        let referenceId = emitted.get(path);
        if (!referenceId) {
          const script = await bundleScript(path);
          // Re-run this hook in watch-mode builds when the script or anything it imports changes.
          script.watchFiles.forEach(file => this.addWatchFile(file));
          referenceId = this.emitFile({ name: `${name}.js`, source: script.code, type: 'asset' });
          emitted.set(path, referenceId);
        }
        // Vite replaces this placeholder with the asset URL, the way it does for its own `?url`
        // imports. Unlike `import.meta.ROLLUP_FILE_URL_*`, it goes through `renderBuiltUrl` in
        // SSR builds too, so the server renders a public URL instead of a file path.
        return `export default ${JSON.stringify(`__VITE_ASSET__${referenceId}__`)};`;
      },
    },
    name: 'script-url',
  };
}
