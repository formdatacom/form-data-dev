import { generate } from '@form-data-dev/catalog';

const { rules, pack, outDir } = await generate();
console.log(`Generated ${rules.length} rules and ${pack.length} cases in ${outDir}`);
