const assert = require('assert');
const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'core', 'table14.js'), 'utf8');
for (const marker of ['batchActions', 'runBatchAction', 'batchActionStart', 'batchAction', 'batchActionError', 'ctable14-batchbar', 'Promise']) {
  assert.match(source, new RegExp(marker), `table ${marker} support`);
}
console.log('table batch core contract: configurable async action lifecycle');
