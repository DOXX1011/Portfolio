import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import mediaPaths from '../src/lib/markdown-media.mjs';

const read = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const directory = name => readdir(new URL('../' + name + '/', import.meta.url));

test('the two Work cards await repository links', async () => {
  const files = (await directory('src/content/projects')).filter(name => name.endsWith('.md')).sort();
  assert.deepEqual(files, ['argus.md', 'soc-home-lab.md']);
  for (const name of files) assert.match(await read('src/content/projects/' + name), /^published: false$/m);
});

test('profile and settings have valid starter JSON', async () => {
  const profile = JSON.parse(await read('src/content/profile.json'));
  const settings = JSON.parse(await read('src/content/settings.json'));
  assert.equal(profile.name, settings.title);
  assert.equal(profile.education.length, 2);
  assert.equal(settings.theme, 'system');
});

test('CMS paths and collection references match the source tree', async () => {
  const config = await read('.pages.yml');
  for (const match of config.matchAll(/^\s*(?:path|input): "([^"]+)"$/gm)) {
    if (match[1].endsWith('.json')) await read(match[1]);
    else await directory(match[1]);
  }
  for (const collection of ['categories', 'projects', 'articles']) assert.match(config, new RegExp('name: "' + collection + '"'));
  assert.equal(config.split('name: "externalUrl"').length - 1, 2);
  assert.doesNotMatch(config, /name: "body"/);
});

test('Markdown media plugin respects root and alternate deployment paths', () => {
  for (const base of ['/', '/portfolio', '/portfolio/']) {
    const img = { tagName: 'img', properties: { src: '/media/images/example.png' } };
    const pdf = { tagName: 'a', properties: { href: '/media/documents/example.pdf' } };
    const remote = { tagName: 'img', properties: { src: 'https://example.org/image.png' } };
    mediaPaths(base)({ children: [img, pdf, remote] });
    assert.equal(img.properties.src, base.replace(/\/$/, '') + '/media/images/example.png');
    assert.equal(pdf.properties.href, base.replace(/\/$/, '') + '/media/documents/example.pdf');
    assert.equal(remote.properties.src, 'https://example.org/image.png');
    assert.equal(img.properties.loading, 'lazy');
  }
});

