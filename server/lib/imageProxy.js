const ALLOWED_HOSTS = new Set([
  's4.anilist.co',
  'media.kitsu.app',
  'i0.wp.com',
  'i1.wp.com',
  'i2.wp.com',
  'i3.wp.com',
  'otakudesu.or.at',
  'www.otakudesu.or.at',
]);
const MAX_BYTES = 8 * 1024 * 1024;
const CACHE_LIMIT = 80;
const CACHE_TTL = 24 * 60 * 60 * 1000;

export class ImageProxy {
  constructor({ fetchImpl = globalThis.fetch, now = () => Date.now() } = {}) {
    this.fetchImpl = fetchImpl;
    this.now = now;
    this.cache = new Map();
  }

  static isAllowed(value) {
    try {
      const url = new URL(String(value));
      return (url.protocol === 'https:' || url.protocol === 'http:') && ALLOWED_HOSTS.has(url.hostname);
    } catch {
      return false;
    }
  }

  async get(url) {
    if (!ImageProxy.isAllowed(url)) return null;
    const key = String(url);
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > this.now()) return cached.value;

    let response;
    try {
      response = await this.fetchImpl(key, {
        headers: {
          Accept: 'image/avif,image/webp,image/jpeg,image/png,image/*;q=0.8',
          'User-Agent': 'ReogNime/1.0 (+https://www.reognime.site)',
        },
        signal: AbortSignal.timeout(12_000),
      });
    } catch {
      return null;
    }

    if (response.url && !ImageProxy.isAllowed(response.url)) return null;
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.toLowerCase().startsWith('image/')) return null;
    const declaredLength = Number(response.headers.get('content-length')) || 0;
    if (declaredLength > MAX_BYTES) return null;

    let bytes;
    try {
      bytes = new Uint8Array(await response.arrayBuffer());
    } catch {
      return null;
    }
    if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) return null;

    const value = { bytes, contentType };
    this.cache.delete(key);
    this.cache.set(key, { value, expiresAt: this.now() + CACHE_TTL });
    while (this.cache.size > CACHE_LIMIT) this.cache.delete(this.cache.keys().next().value);
    return value;
  }
}
