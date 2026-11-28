import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KitsuArtwork } from './lib/kitsuArtwork.js';

function response(data) {
  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('Kitsu artwork picks the exact HD cover and caches it', async () => {
  const calls = [];
  const resolver = new KitsuArtwork({
    fetchImpl: async (url) => {
      calls.push(String(url));
      return response([
        {
          attributes: {
            canonicalTitle: 'Hotaru no Yomeiri',
            titles: { en: 'Hotaru no Yomeiri' },
            coverImage: {
              large: 'https://media.test/hotaru-large.jpg',
              meta: { dimensions: { large: { width: 3360, height: 800 } } },
            },
          },
        },
        {
          attributes: {
            canonicalTitle: 'Hotaru no Yomeiri: Choitashi',
            coverImage: {
              large: 'https://media.test/short.jpg',
              meta: { dimensions: { large: { width: 3360, height: 800 } } },
            },
          },
        },
      ]);
    },
  });

  const first = await resolver.resolve('Hotaru no Yomeiri');
  assert.deepEqual(first, {
    url: 'https://media.test/hotaru-large.jpg',
    width: 3360,
    height: 800,
    provider: 'Kitsu',
  });
  assert.equal(calls.length, 1);
  await resolver.resolve('Hotaru no Yomeiri');
  assert.equal(calls.length, 1, 'cached title should not call Kitsu twice');
});

test('Kitsu artwork rejects low-resolution covers and unrelated matches', async () => {
  const resolver = new KitsuArtwork({
    fetchImpl: async () =>
      response([
        {
          attributes: {
            canonicalTitle: 'Hotaru no Yomeiri',
            coverImage: {
              large: 'https://media.test/too-small.jpg',
              meta: { dimensions: { large: { width: 1280, height: 480 } } },
            },
          },
        },
        {
          attributes: {
            canonicalTitle: 'Completely Different Show',
            coverImage: {
              large: 'https://media.test/wrong.jpg',
              meta: { dimensions: { large: { width: 3360, height: 800 } } },
            },
          },
        },
      ]),
  });

  assert.equal(await resolver.resolve('Hotaru no Yomeiri'), null);
});
