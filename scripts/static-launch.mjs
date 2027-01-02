// Temporary iOS cold-start control. Run after Workbox has finished so that
// neither the control nor its launch artwork enters the production precache.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const revision = (process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' })).trim();
assert.match(revision, /^[0-9a-f]{40}$/);
const id = revision.slice(0, 7);
const name = 'E ' + id;
const manifest = JSON.parse(await readFile('dist/manifest.webmanifest', 'utf8'));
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
// Each arm has a separate iOS identity and artwork URLs. Compare B/C/D to E,
// which is a fresh installation of the same control as the original A.
async function publish(letter, page, build = revision) {
  const short = build.slice(0, 7);
  const slug = letter === 'A' ? short : short + '-' + letter.toLowerCase();
  const dir = 'dist/launch-test/' + slug;
  const base = manifest.scope + 'launch-test/' + slug + '/';
  const label = letter + ' ' + short;
  const output = page.replaceAll(name, label).replaceAll(revision, build)
    .replace('Arcana Static ' + id, 'Arcana Static ' + (letter === 'A' ? short : label));
  const minimal = letter === 'F' || letter === 'G';
  const artwork = letter !== 'B' && letter !== 'F';
  assert.equal(output.includes(logo), !minimal);
  assert.doesNotMatch(output, /<script\b|id="root"|\bonload=/i);
  if (minimal) assert.doesNotMatch(output, /arcana-boot|<svg|rel="stylesheet"|transform:|animation:/i);
  assert.equal(output.match(/rel="apple-touch-startup-image"/g)?.length ?? 0, artwork ? 13 : 0);
  if (letter === 'C') assert.match(output, /status-bar-style" content="black"/);
  if (letter === 'D') assert.doesNotMatch(output, /translateZ/);
  await mkdir(dir, {recursive:true});
  if (artwork) await cp('dist/launch', dir + '/launch', {recursive:true});
  await writeFile(dir + '/manifest.webmanifest', JSON.stringify({
    ...manifest, name:label, short_name:label, description:'Static Arcana launch test',
    id:base, scope:base, start_url:base,
  }));
  await writeFile(dir + '/index.html', output);
  console.log('Static launch control:', base);
}

await publish('A', html, '9b1668b05f31ba10070e1d91f72afc610f872123');
await publish('E', html);
await publish('B', html.replace(/<link rel="apple-touch-startup-image"[^>]*>/g, ''));
await publish('C', html.replace('content="black-translucent"', 'content="black"'));
assert.match(html, /transform:translateZ\(0\)/);
await publish('D', html.replace('transform:translateZ(0)', 'transform:none'));

// Independent of the production layout, stylesheets, SVG and runtime. Keep a
// small document marker to distinguish the first web paint from iOS artwork.
const artwork = html.match(/<link rel="apple-touch-startup-image"[^>]*>/g);
const minimal = `<!doctype html>
<html lang="de" style="background:#19191c;color-scheme:dark">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; manifest-src 'self'">
<meta name="viewport" content="width=device-width, initial-scale=1.0, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#19191c">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="${name}">
<link rel="apple-touch-icon" href="${manifest.scope}apple-touch-icon.png?v=classic-v2">
<link rel="manifest" href="./manifest.webmanifest">
<title>${name}</title>
</head>
<body style="margin:0;color:#aaa;font:16px system-ui;text-align:center">
<p style="margin:0;padding-top:45vh">HTML · ${name}</p>
</body></html>`;
await publish('F', minimal);
await publish('G', minimal.replace('</head>', artwork.join('\n') + '\n</head>'));

const controls = [
  ['F', 'Minimal', 'Nur eine dunkle Seite mit Text. Kein iOS-Startbild.'],
  ['G', 'Minimal mit Startbild', 'Wie F, mit dem iOS-Startbild von Arcana.'],
  ['E', 'Statisches Arcana', 'Das Logo bleibt stehen. Kein React und kein JavaScript.'],
  ['B', 'Ohne Startbild', 'Wie E, ohne iOS-Startbild.'],
  ['C', 'Statusleiste', 'Wie E, mit schwarzer statt durchscheinender Statusleiste.'],
  ['D', 'Logo ohne translateZ', 'Wie E, ohne den 3D-Transform des Logos.'],
];
const links = controls.map(([key, title, detail]) =>
  `<a href="./${id}-${key.toLowerCase()}/"><b>${key} · ${title}</b><span>${detail}</span></a>`).join('\n');
await writeFile('dist/launch-test/index.html', `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#19191c">
<title>Arcana · iOS-Starttest</title>
<style>
body{max-width:36rem;margin:auto;padding:24px 20px 60px;background:#19191c;color:#fafafa;font:16px/1.5 system-ui}
h1{font: bold 32px Georgia} small,b{color:#c7afe3}
a{display:block;background:#2c3037;padding:16px;border-radius:16px;margin:10px 0;text-decoration:none}
span{display:block;color:#d1d3de;margin-top:4px}
</style></head><body>
<small>ARCANA · ${id}</small><h1>iOS-Starttest</h1>
<p>Öffne F, G und E einzeln in Safari. Füge jeweils die geöffnete Testseite über „Teilen“ zum Home-Bildschirm hinzu. Aktiviere „Als Web-App öffnen“, falls angeboten.</p>
<p>Starte jede Variante dreimal über ihr Symbol. Schließe sie vor jedem Start im App-Umschalter vollständig. Bleib online. Die Seiten zeigen absichtlich nur Text oder das Logo und greifen auf keinen Spielstand zu.</p>
${links}
<h2>Was beobachten?</h2>
<p>Wird der untere Rand kurz weiß? Bei G verschwindet das Logo, sobald der Text „HTML“ erscheint. Notiere, ob der Blitz davor, dabei oder danach auftritt. Vergleiche anschließend mit Arcana.</p>
<p>Wenn nur E flackert, teste zusätzlich B, C und D. Notiere je Variante die Anzahl auffälliger Starts, dein iPhone-Modell und die iOS-Version.</p>
</body></html>`);
