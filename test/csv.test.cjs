const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Transpile the actual visual so these checks exercise the function used by export.
const source = fs.readFileSync(path.join(__dirname, '../src/visual.ts'), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const exportsObject = {};
vm.runInNewContext(js, { exports: exportsObject, Date, require: () => ({}) });
const escape = exportsObject.escapeCsvCell;
const cases = [
  ['a"b', '"a""b"'], ['a,b', '"a,b"'], ['a\nb', '"a\nb"'],
  [null, '""'], [undefined, '""'],
  [new Date('2026-01-01T00:00:00Z'), '"2026-01-01T00:00:00.000Z"'],
  [new Date(NaN), '""'], ['=1+1', '"\'=1+1"'],
  ['+1', '"\'+1"'], ['@x', '"\'@x"'], ['\tx', '"\'\tx"'],
  ['\rx', '"\'\rx"'], [-5, '"-5"'], ['-5', '"\'-5"'],
  ['=Header', '"\'=Header"'],
];
for (const [value, expected] of cases) assert.equal(escape(value), expected);
console.log(`CSV escaping: ${cases.length} cases passed`);
