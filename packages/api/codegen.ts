import type { CodegenConfig } from '@graphql-codegen/cli';
import { existsSync } from 'node:fs';
import process from 'node:process';
import * as v from 'valibot';

const scalars = {
  ID: 'number',
  Time: 'string',
};

// Resolved from this file rather than from the current directory, because IDE plugins load the
// config through graphql.config.ts in the repository root.
const envFile = new URL('.env', import.meta.url);

// The .env file is optional, but process.loadEnvFile throws if it is missing.
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const env = v.parse(
  v.looseObject({
    SCHEMA_INTROSPECTION_URL: v.optional(
      v.pipe(v.string(), v.nonEmpty()),
      'https://mini-apps.store/api/gql',
    ),
  }),
  process.env,
);

// Relative paths are resolved from the current directory, so run this config from packages/api.
export default {
  generates: {
    '../../': {
      config: {
        declarationKind: 'interface',
        flattenGeneratedTypes: true,
        flattenGeneratedTypesIncludeFragments: true,
        printFieldsOnNewLines: true,
        scalars,
        useTypeImports: true,
      },
      documents: ['../../apps/admin/**/*.gql', '../../apps/launcher/**/*.gql'],
      plugins: [
        'typescript-operations',
        'typed-document-node',
        { add: { content: '/* eslint-disable */' } },
      ],
      preset: 'near-operation-file-preset',
      presetConfig: {
        baseTypesPath: '~@workspace/api/schema',
        extension: '.ts',
      },
    },
    './src/schema.ts': {
      config: {
        scalars,
      },
      plugins: [
        'typescript',
        { add: { content: '/* eslint-disable */' } },
      ],
    },
  },
  overwrite: true,
  schema: env.SCHEMA_INTROSPECTION_URL,
} satisfies CodegenConfig;
