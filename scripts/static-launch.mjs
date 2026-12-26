// Temporary iOS cold-start control. Run after Workbox has finished so that
// neither the control nor its launch artwork enters the production precache.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const revision = (process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' })).trim();
assert.match(revision, /^[0-9a-f]{40}$/);
const id = revision.slice(0, 7);
const name = 'A ' + id;
const manifest = JSON.parse(await readFile('dist/manifest.webmanifest', 'utf8'));
const dir = 'dist/launch-test/' + id;
const base = manifest.scope + 'launch-test/' + id + '/';
const source = await readFile('dist/index.html', 'utf8');
const logo = source.match(/<svg aria-hidden="true"[^>]*>.*?<\/svg>/s)?.[0];
assert.ok(logo);
const html = source
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<link\b[^>]*>/gi, link => {
    if (link.includes('rel="manifest"')) return '<link rel="manifest" href="./manifest.webmanifest">';
    if (link.includes('rel="apple-touch-startup-image"'))
      return link.replace(manifest.scope + 'launch/', './launch/');
    if (/rel="(icon|apple-touch-icon)"/.test(link)) return link;
    return '';
  })
  .replace(/<title>.*?<\/title>/, '<title>' + name + '</title>')
  .replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]+/, '$1' + name)
  .replace('<div id="root"></div>', '')
  .replace('aria-label="Arcana"', 'aria-label="Arcana Static ' + id + '"')
  .replace('<head>', '<head>\n    <meta name="arcana-build" content="' + revision + '">\n    <meta http-equiv="Content-Security-Policy" content="script-src \'none\'; worker-src \'none\'">');

assert.doesNotMatch(html, /<script\b|rel="(?:modulepreload|preload|stylesheet)"|id="root"|\bonload=/i);
assert.equal(html.match(/id="arcana-boot"/g)?.length, 1);
assert.ok(html.includes(logo));
assert.equal(manifest.background_color, '#19191c');
assert.equal(manifest.theme_color, '#19191c');
assert.equal(html.match(/rel="apple-touch-startup-image"/g)?.length, 13);
assert.ok(!(await readFile('dist/sw.js', 'utf8')).includes('launch-test/' + id));
await mkdir(dir, {recursive:true});
await cp('dist/launch', dir + '/launch', {recursive:true});
await writeFile(dir + '/manifest.webmanifest', JSON.stringify({
  ...manifest, name, short_name:name, description:'Static Arcana launch test',
  id:base, scope:base, start_url:base,
}));
await writeFile(dir + '/index.html', html);
console.log('Static launch control:', base);
