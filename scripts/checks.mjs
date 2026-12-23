// Checks that every library role is ranked as the right kind of role and builds a whole pack.
//   node scripts/checks.mjs
import { build as esbuild } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = await esbuild({ stdin: { contents: "export * from './src/tool/library'; export * from './src/tool/strings'; export { EMPTY_FORM } from './src/tool/data';", resolveDir: root, loader: 'ts' }, bundle: true, format: 'esm', write: false, logLevel: 'error' });
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

let pass = 0; const bad = [];
const is = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else bad.push(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
const roles = m.ROLE_LIBRARY.flatMap((g) => g.roles.map((r) => ({ ...r, group: g.id })));
const GROUP_FAM = { eng: 'eng', design: 'design', product: 'gtm', marketing: 'gtm', sales: 'gtm', people: 'people', ops: 'gtm' };
for (const r of roles) {
  const b = m.brief({ ...m.EMPTY_FORM, title: r.title, must: r.inc, exc: r.exc }, 'bal', '');
  const fam = r.fam ?? b.fam;
  // AI and ML engineers are engineers, so the data tab may hold either
  is(r.name + ' is ranked as the right kind of role', r.group === 'data' ? ['data', 'eng'].includes(fam) : fam === GROUP_FAM[r.group], true);
  is(r.name + ' builds the whole pack', m.buildPack({ ...b, fam }).length >= 9, true);
}
if (bad.length) { console.error(bad.join('\n')); console.error(`checks: ${pass} passed, ${bad.length} failed`); process.exit(1); }
console.log(`checks: ${pass} passed, 0 failed`);
