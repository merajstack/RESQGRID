import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const distAssets = path.resolve(process.cwd(), 'dist/assets');
if (!fs.existsSync(distAssets)) {
  console.error('dist/assets not found. Run build first.');
  process.exit(1);
}

const files = fs.readdirSync(distAssets);
const indexJs = files.find((f) => f.startsWith('index-') && f.endsWith('.js'));
if (!indexJs) {
  console.error('Initial index-*.js chunk not found in dist/assets.');
  process.exit(1);
}

const indexPath = path.join(distAssets, indexJs);
const indexBuf = fs.readFileSync(indexPath);
const gzipKb = zlib.gzipSync(indexBuf).length / 1024;
const MAX_GZIP_KB = 95;

if (gzipKb > MAX_GZIP_KB) {
  console.error(`Bundle budget exceeded: ${indexJs} is ${gzipKb.toFixed(2)} kB gzip (max ${MAX_GZIP_KB} kB).`);
  process.exit(1);
}

const SECRET_PATTERNS = [/AQ\.Ab8[A-Za-z0-9_-]{10,}/, /GEMINI_API_KEY/, /ghp_[A-Za-z0-9]{20,}/, /-----BEGIN [A-Z ]+PRIVATE KEY-----/];
for (const file of files) {
  if (!file.endsWith('.js') && !file.endsWith('.css')) continue;
  const content = fs.readFileSync(path.join(distAssets, file), 'utf8');
  for (const pat of SECRET_PATTERNS) {
    if (pat.test(content)) {
      console.error(`Secret pattern ${pat} detected in ${file}`);
      process.exit(1);
    }
  }
}

process.stdout.write(`Bundle & secret check passed: ${indexJs} = ${gzipKb.toFixed(2)} kB gzip (budget ${MAX_GZIP_KB} kB)\n`);
