const fs = require('fs');
const file = 'src/lib/api.ts';
const lines = fs.readFileSync(file, 'utf8').split('\n');
let out = [];
for(let i=0; i<lines.length; i++) {
  if (lines[i].includes('catch (err') && lines[i+1] && lines[i+1].includes('console.warn("Backend offline')) {
    out.push('    } catch (err) {');
    out.push('      throw err;');
    out.push('    }');
    let braces = 1;
    let j = i + 1;
    while(j < lines.length && braces > 0) {
      if (lines[j].includes('{')) braces += (lines[j].match(/\{/g) || []).length;
      if (lines[j].includes('}')) braces -= (lines[j].match(/\}/g) || []).length;
      j++;
    }
    i = j - 1;
  } else {
    out.push(lines[i]);
  }
}
fs.writeFileSync(file, out.join('\n'));
console.log("Fixed api.ts");
