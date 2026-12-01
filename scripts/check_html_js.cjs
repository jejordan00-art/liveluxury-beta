const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('platform_showcase.html', 'utf-8');
const scriptMatches = html.matchAll(/<script(?![^>]*(?:src=|type=["']application\/(?:ld\+)?json["']))[^>]*>([\s\S]*?)<\/script>/gi);

let scriptIndex = 0;
let errors = 0;

for (const match of scriptMatches) {
  scriptIndex++;
  const code = match[1];
  try {
    new vm.Script(code);
    console.log(`Script #${scriptIndex} syntax OK (${code.length} chars)`);
  } catch (err) {
    console.error(`Syntax error in script #${scriptIndex}:`, err.message);
    errors++;
  }
}

if (errors === 0) {
  console.log(`All ${scriptIndex} inline scripts have valid JS syntax!`);
} else {
  process.exit(1);
}
