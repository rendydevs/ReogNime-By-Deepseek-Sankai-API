import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ImageProxy } from './lib/imageProxy.js';

test('image proxy only accepts allowlisted image hosts', async () => {
  assert.equal(ImageProxy.isAllowed('https://s4.anilist.co/a.jpg'), true);
  assert.equal(ImageProxy.isAllowed('https://media.kitsu.app/a.jpg'), true);
  assert.equal(ImageProxy.isAllowed('https://evil.example/a.jpg'), false);
  assert.equal(ImageProxy.isAllowed('file:///tmp/a.jpg'), false);
});

test('image proxy rejects non-image responses and caches valid bytes', async () => {
  let calls = 0;
  const proxy = new ImageProxy({
    fetchImpl: async () => {
      calls += 1;
      return new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: { 'content-type': 'image/jpeg', 'content-length': '3' },
      });
    },
  });

  const first = await proxy.get('https://s4.anilist.co/a.jpg');
  assert.equal(first.contentType, 'image/jpeg');
  assert.deepEqual([...first.bytes], [1, 2, 3]);
  await proxy.get('https://s4.anilist.co/a.jpg');
  assert.equal(calls, 1, 'cached image should not fetch twice');

  const noImage = new ImageProxy({
    fetchImpl: async () =>
      new Response('not an image', { status: 200, headers: { 'content-type': 'text/html' } }),
  });
  assert.equal(await noImage.get('https://s4.anilist.co/a.jpg'), null);
});
