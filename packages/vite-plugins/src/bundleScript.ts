import { nodeResolve } from '@rollup/plugin-node-resolve';
import { readFile } from 'node:fs/promises';
import { type Plugin, rollup } from 'rollup';
import esbuild from 'rollup-plugin-esbuild';

const RAW_SUFFIX = '?raw';

/**
 * Loads `?raw` imports as strings, the way Vite does.
 */
function rawPlugin(): Plugin {
  return {
    async load(id) {
      if (!id.endsWith(RAW_SUFFIX)) {
        return;
      }
      const filePath = id.slice(0, -RAW_SUFFIX.length);
      // Rollup doesn't treat an id with a query as a file, so it has to be listed explicitly.
      this.addWatchFile(filePath);
      const content = await readFile(filePath, 'utf8');
      return `export default ${JSON.stringify(content)};`;
    },
    name: 'raw',
    async resolveId(source, importer) {
      if (!source.endsWith(RAW_SUFFIX)) {
        return;
      }
      const resolved = await this.resolve(source.slice(0, -RAW_SUFFIX.length), importer, {
        skipSelf: true,
      });
      return resolved && `${resolved.id}${RAW_SUFFIX}`;
    },
  };
}

export interface BundledScript {
  /**
   * Minified IIFE.
   */
  code: string;
  /**
   * The script's own source files and the local files it imports, without dependencies from
   * node_modules.
   */
  watchFiles: string[];
}

/**
 * Bundles a script with its imports into a minified IIFE.
 *
 * Rollup is used rather than esbuild for its tree-shaking: it drops unused members of
 * namespace re-exports (`import * as fp from 'fp-ts'`, then `fp.either.map`), which esbuild
 * keeps. For a script importing `@tma.js/sdk-vue`, that is 20 KB instead of 74 KB.
 */
export async function bundleScript(filePath: string): Promise<BundledScript> {
  const bundle = await rollup({
    input: filePath,
    onwarn(warning, warn) {
      // fp-ts's ES modules reference top-level `this`, which rollup rewrites to `undefined`.
      if (warning.code !== 'THIS_IS_UNDEFINED') {
        warn(warning);
      }
    },
    plugins: [
      rawPlugin(),
      nodeResolve({ browser: true, extensions: ['.js', '.ts'] }),
      esbuild({ minify: true, sourceMap: false }),
    ],
  });
  try {
    const { output: [{ code }] } = await bundle.generate({ compact: true, format: 'iife' });
    return {
      code: code.trim(),
      watchFiles: bundle.watchFiles.filter(id => !/[\\/]node_modules[\\/]/.test(id) && !id.includes('?')),
    };
  } finally {
    await bundle.close();
  }
}
