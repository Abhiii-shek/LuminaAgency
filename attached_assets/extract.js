const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const zips = [
  { file: 'Mockups-20251127T173625Z-1-001_1764265227291.zip', dir: 'mockups' },
  { file: 'Save the Date-20251127T173625Z-1-001_1764265227291.zip', dir: 'save_the_date' },
  { file: 'Post Videos Reels-20251127T173838Z-1-001_1764265227291.zip', dir: 'post_reels' },
  { file: 'Logo reveal-20251127T173840Z-1-001_1764265227291.zip', dir: 'logo_reveal' }
];

zips.forEach(({file, dir}) => {
  try {
    const size = fs.statSync(file).size;
    if (size === 0) {
      console.log(`⚠️  ${file} is empty (0 bytes)`);
      return;
    }
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    
    execSync(`jar xf "${file}" -C ${dir}`, {stdio: 'pipe'});
    console.log(`✓ Extracted ${file}`);
  } catch(e) {
    console.log(`✗ Could not extract ${file}: ${e.message}`);
  }
});

// List what we have
console.log('\n📁 Available files:');
zips.forEach(({dir}) => {
  if (fs.existsSync(dir)) {
    const files = fs.readdirSync(dir).filter(f => ['.jpg','.png','.jpeg','.gif'].some(ext => f.toLowerCase().endsWith(ext)));
    console.log(`${dir}: ${files.length} images - ${files.slice(0,3).join(', ')}`);
  }
});
