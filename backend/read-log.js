const fs = require('fs');
try {
  const content = fs.readFileSync('current_backend.log', 'utf8');
  const lines = content.split('\n');
  console.log(lines.slice(-100).join('\n'));
} catch (e) {
  console.error(e);
}
