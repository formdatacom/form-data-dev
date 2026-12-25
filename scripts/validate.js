import { formatProblems, loadCatalog } from '@form-data-dev/catalog';

const { entries, problems } = await loadCatalog(process.argv[2]);
if (problems.length) {
  console.error(formatProblems(problems));
  console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'} found.`);
  process.exitCode = 1;
} else {
  const cases = entries.reduce((n, e) => n + e.cases.length, 0);
  console.log(`${entries.length} rules and ${cases} cases are valid.`);
}
