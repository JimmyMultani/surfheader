// Writes the Firefox update manifest (updates.json) for a signed build.
// Usage: node scripts/updates-json.mjs <manifest.json> <signed.xpi> <xpi-url> <out-file>
// The release workflow attaches the result to the GitHub release, and the manifest's
// gecko.update_url points at the latest release's copy. Firefox only follows https update
// links and checks the downloaded file against update_hash.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [manifestPath, xpiPath, xpiUrl, outFile] = process.argv.slice(2);
if (!outFile) {
  throw new Error(
    'Usage: node scripts/updates-json.mjs <manifest.json> <signed.xpi> <xpi-url> <out-file>',
  );
}
if (!xpiUrl.startsWith('https://')) {
  throw new Error('The .xpi URL must be https');
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const { id } = manifest.browser_specific_settings?.gecko ?? {};
if (!id) {
  throw new Error('The manifest needs gecko.id');
}

const update = {
  version: manifest.version,
  update_link: xpiUrl,
  update_hash: `sha256:${createHash('sha256').update(readFileSync(xpiPath)).digest('hex')}`,
};
writeFileSync(outFile, `${JSON.stringify({ addons: { [id]: { updates: [update] } } }, null, 2)}\n`);
console.log(`${update.version} → ${update.update_link}`);
