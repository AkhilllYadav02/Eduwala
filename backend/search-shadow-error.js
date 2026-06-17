const fs = require('fs');
try {
  const content = fs.readFileSync('current_backend.log', 'utf8');
  if (content.includes('Failed to create default shadow course')) {
    console.log('Found failure in logs!');
    // Print lines containing it
    const lines = content.split('\n');
    lines.forEach(line => {
      if (line.includes('Failed to create default shadow course') || line.includes('shadow course')) {
        console.log(line);
      }
    });
  } else {
    console.log('No shadow course failures found in current_backend.log');
  }
} catch (e) {
  console.error(e);
}
