import * as fs from 'node:fs';
import * as path from 'node:path';

try {
  const botDir = process.env.MAKEFUN_BOT_DIR || process.cwd();
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;

  const inputPath = path.join(botDir, 'POST.json');
  const fileContent = fs.readFileSync(inputPath);

  let parsed: any;
  try {
    parsed = JSON.parse(fileContent.toString('utf8'));
  } catch (err) {
    throw new Error(`Invalid JSON in POST.json: ${err}`);
  }

  if (!parsed || typeof parsed !== 'object' || typeof parsed.url !== 'string') {
    throw new Error('POST.json must have a string field "url"');
  }

  const url = parsed.url;
  if (!url.startsWith('https://x.com/') && !url.startsWith('https://twitter.com/')) {
    throw new Error('URL must start with https://x.com/ or https://twitter.com/');
  }

  const statusMatch = url.match(/\/status\/(\d+)/);
  if (!statusMatch) {
    throw new Error('URL must contain /status/ followed by one or more digits');
  }

  if (statusMatch[1] === '0') {
    throw new Error('Status ID must not be "0"');
  }

  if (outputDir) {
    fs.mkdirSync(outputDir, { recursive: true });
    const outputPath = path.join(outputDir, 'POST.json');
    fs.writeFileSync(outputPath, fileContent);
  }

  console.log('Successfully validated and copied POST.json');
} catch (err: any) {
  console.error(err.message || err);
  process.exit(1);
}
