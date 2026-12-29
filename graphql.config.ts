// GraphQL IDE plugins look for this file upwards from the opened *.gql file, so it has to stay in
// the repository root. Code generation itself is configured in packages/api/codegen.ts.
import codegen from './packages/api/codegen.ts';

export default { schema: codegen.schema };
