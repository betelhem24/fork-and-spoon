const fs = require('fs');
const path = require('path');

// 1x1 transparent PNG
const buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64');

fs.writeFileSync('f:\\Desktop\\fork-and-spoon\\fronted\\test_image.png', buffer);
console.log('Image created');
