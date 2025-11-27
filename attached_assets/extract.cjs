const { execSync } = require('child_process');
const fs = require('fs');

const zips = [
  { file: 'Mockups-20251127T173625Z-1-001_1764265227291.zip', dir: 'mockups' },
  { file: 'Save the Date-20251127T173625Z-1-001_1764265227291.zip', dir: 'save_the_date' }
];

zips.forEach(({file, dir}) => {
  try {
    const size = fs.statSync(file).size;
    if (size === 0) {
      console.log(`⚠️  ${file} is empty`);
      return;
    }
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {recursive: true});
    }
    
    execSync(`jar xf "${file}"`, {cwd: dir, stdio: 'pipe'});
    console.log(`✓ ${file}`);
    
    // List images
    const files = fs.readdirSync(dir).filter(f => /\.(jpg|jpeg|png|gif|mp4|mov)$/i.test(f));
    console.log(`  Found: ${files.join(', ')}`);
  } catch(e) {
    console.log(`✗ ${file}: ${e.message}`);
  }
});
