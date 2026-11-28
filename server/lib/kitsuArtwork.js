const KITSU_URL = 'https://kitsu.io/api/edge/anime';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
const CACHE_LIMIT = 500;
const MIN_WIDTH = 1920;
const MIN_HEIGHT = 700;

function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function candidateTitles(attributes) {
  const titles = attributes?.titles ?? {};
  return [
    attributes?.canonicalTitle,
    titles.en,
    titles.en_jp,
    titles.ja_jp,
    titles.en_us,
  ].filter((title) => typeof title === 'string' && title.trim());
}

function titleScore(query, candidate) {
  const wanted = normalize(query);
  const got = normalize(candidate);
  if (!wanted || !got) return 0;
  if (got === wanted) return 100;
  if (got.includes(wanted) || wanted.includes(got)) return 72;
  const wantedTokens = new Set(wanted.split(' ').filter((token) => token.length > 2));
  const gotTokens = new Set(got.split(' ').filter((token) => token.length > 2));
  if (!wantedTokens.size || !gotTokens.size) return 0;
  let shared = 0;
  for (const token of wantedTokens) if (gotTokens.has(token)) shared += 1;
  return Math.round((shared / wantedTokens.size) * 55);
}

function bestMatch(query, candidates) {
  let best = null;
  for (const item of candidates) {
    const attributes = item?.attributes ?? {};
    const score = Math.max(...candidateTitles(attributes).map((title) => titleScore(query, title)), 0);
    if (score >= 70 && (!best || score > best.score)) best = { item, score };
  }
  return best?.item ?? null;
}

export class KitsuArtwork {
  constructor({ fetchImpl = globalThis.fetch, now = () => Date.now() } = {}) {
    this.fetchImpl = fetchImpl;
    this.now = now;
    this.cache = new Map();
  }

  async resolve(title) {
    const key = normalize(title);
    if (!key) return null;
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > this.now()) return cached.value;

    const url = `${KITSU_URL}?filter%5Btext%5D=${encodeURIComponent(title)}&page%5Blimit%5D=5`;
    let media = null;
    try {
      const response = await this.fetchImpl(url, {
        headers: {
          Accept: 'application/vnd.api+json',
          'User-Agent': 'ReogNime/1.0 (+https://www.reognime.site)',
        },
        signal: AbortSignal.timeout(8_000),
      });
      if (response.ok) {
        const payload = await response.json();
        media = bestMatch(title, Array.isArray(payload?.data) ? payload.data : []);
      }
    } catch {
      media = null;
    }

    const cover = media?.attributes?.coverImage ?? {};
    const large = typeof cover.large === 'string' ? cover.large : '';
    const dimensions = cover.meta?.dimensions?.large ?? {};
    const width = Number(dimensions.width) || 0;
    const height = Number(dimensions.height) || 0;
    const value = large && width >= MIN_WIDTH && height >= MIN_HEIGHT
      ? { url: large, width, height, provider: 'Kitsu' }
      : null;

    this.cache.delete(key);
    this.cache.set(key, { value, expiresAt: this.now() + (value ? CACHE_TTL : 60 * 60 * 1000) });
    while (this.cache.size > CACHE_LIMIT) this.cache.delete(this.cache.keys().next().value);
    return value;
  }
}
