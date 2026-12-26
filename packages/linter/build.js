// Bundle the rule folders so the published package works without a checkout.
import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { loadRules } from './src/node.js';

const here = dirname(fileURLToPath(import.meta.url));

export async function bundleRules(root = process.env.RULES_DIR || join(here, '../../rules')) {
  const slugs = readdirSync(root).filter((slug) => existsSync(join(root, slug, 'rule.json')));
  const composed = new Map((await loadRules(root)).map((e) => [e.rule.id, e.rule]));
  const imports = slugs.map((slug, i) => {
    const file = (name) => JSON.stringify(`./${slug}/${name}`);
    const detector = existsSync(join(root, slug, 'check.js')) ? `import * as d${i} from ${file('check.js')};` : `const d${i} = null;`;
    return `const r${i} = ${JSON.stringify(composed.get(slug))};\nimport a${i} from ${file('agent.md')};\n${detector}`;
  });
  const list = slugs.map((_, i) => `{ rule: r${i}, detector: d${i}, agent: a${i} }`).join(', ');
  await build({
    stdin: {
      contents: `${imports.join('\n')}\nexport const rules = [${list}].sort((a, b) => a.rule.id.localeCompare(b.rule.id, 'en'));\n`,
      resolveDir: root,
    },
    bundle: true, format: 'esm', platform: 'neutral', loader: { '.md': 'text' },
    outfile: join(here, 'dist/rules.js'), logLevel: 'warning',
  });
  // Rule data and prompts are MIT, like the code.
  copyFileSync(join(here, '../../LICENSE'), join(here, 'dist/LICENSE'));
  return slugs.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`Bundled ${await bundleRules()} rules into packages/linter/dist/rules.js`);
