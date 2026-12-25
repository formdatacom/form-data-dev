import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '@form-data-dev/catalog';
import { serve } from './lib/server.js';

const dir = join(ROOT, 'site/dist');
if (!existsSync(dir)) {
  console.error('Nothing to preview yet. Run "yarn build" first.');
  process.exit(1);
}
const { url } = await serve(dir, Number(process.env.PORT) || 4173);
console.log(`Previewing the production build at ${url}`);
