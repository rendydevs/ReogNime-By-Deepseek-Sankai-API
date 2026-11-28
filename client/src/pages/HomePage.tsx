import { Activity, ArrowRight, CalendarDays, ChevronRight, Clock3, Compass, Database, Gauge, Layers3, ListFilter, Play, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { OtakuCard } from '../components/OtakuCard';
import { OtakuPoster } from '../components/OtakuPoster';
import { Reveal } from '../components/Reveal';
import { TitleMarquee } from '../components/TitleMarquee';
import { ReogMotif } from '../components/ReogMotif';
import { API_HEALTH_URL, api } from '../lib/api';
import { dayLabel, formatRelativeTime, truncate } from '../lib/format';
import { useApi, useDocumentTitle } from '../lib/hooks';
import { usePageSeo } from '../lib/seo';
import { mediaUrl } from '../lib/media';
import { useHdArtwork } from '../lib/useHdArtwork';
import { useWatchHistory } from '../lib/watchHistory';
import type { OtakuServiceStatus } from '../types';


const HOME_FAQ = [
  {
    question: 'Apa itu ReogNime?',
    answer: 'ReogNime adalah katalog anime subtitle Indonesia dengan daftar tayang, anime tamat, jadwal rilis, genre, pencarian judul, dan pemutar episode dari penyedia pihak ketiga.',
  },
  {
    question: 'Apakah perlu akun untuk menyimpan daftar tontonan?',
    answer: 'Tidak perlu akun. Daftar tontonan tersimpan di profil lokal ReogNime dan bisa diekspor sebagai JSON. Pada deployment Vercel, profil lokal dapat direset saat instance restart.',
  },
  {
    question: 'Dari mana data anime di ReogNime berasal?',
    answer: 'Data tayangan berasal dari Otakudesu API. ReogNime tidak menghosting atau mengunggah file video; pemutar diambil dari server video pihak ketiga.',
  },
  {
    question: 'Bagaimana cara menonton anime di ReogNime?',
    answer: 'Pilih judul dari beranda, halaman tayang, atau pencarian. Buka halaman seri, pilih episode, lalu pilih salah satu server yang tersedia.',
  },
];

function HomeSkeleton() {
  return (
    <div className="container watch-loading home-watch-loading">
      <div className="skeleton skeleton-watch-title" />
      <div className="skeleton skeleton-home-search" />
      <div className="skeleton screening-hero-skeleton" />
      <div className="watch-section">
        <div className="skeleton skeleton-title" />
        <div className="watch-grid">
          {Array.from({ length: 10 }, (_, index) => (
            <div className="otaku-skeleton" key={index}>
              <div className="skeleton otaku-skeleton-poster" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line skeleton-line-short" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CatalogHead({
  index,
  title,
  description,
  to,
  action,
}: {
  index: string;
  title: ReactNode;
  description: string;
  to: string;
  action: string;
}) {
  return (
    <div className="watch-section-head">
      <div>
        <p className="section-index">{index}</p>
        <h2>{title}</h2>
      </div>
      <p>
        {description}{' '}
        <Link to={to} className="home-section-link">
          {action} <ArrowRight size={13} />
        </Link>
      </p>
    </div>
  );
}

interface ServiceHealth {
  status: string;
  service: string;
  version: string;
  uptime: number;
  timestamp: string;
  catalog: { titles: number; source: string };
  watch: { source: string; provider: string };
}

interface ServiceStatusProps {
  apiStatus: { phase: 'checking' | 'online' | 'offline'; ms: number | null };
  health: ServiceHealth | null;
  providerStatus: OtakuServiceStatus | null;
  lastChecked: Date | null;
  ongoingCount: number;
  completedCount: number;
}

function formatUptime(seconds: number | null | undefined): string {
  if (!seconds || seconds < 0) return '—';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours} jam ${minutes} mnt`;
  return `${Math.max(1, minutes)} mnt`;
}

function ServiceStatus({ apiStatus, health, providerStatus, lastChecked, ongoingCount, completedCount }: ServiceStatusProps) {
  const online = apiStatus.phase === 'online';
  const checking = apiStatus.phase === 'checking';
  const liveLabel = checking ? 'Memeriksa API' : online ? 'API normal' : 'API tidak tersambung';
  const checkedLabel = lastChecked
    ? new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(lastChecked)
    : '—';
  const quotaUsed = providerStatus?.upstreamRequestsLastMinute ?? null;
  const quotaLimit = providerStatus?.upstreamLimitPerMinute ?? 30;
  const quotaPercent = quotaUsed === null ? 0 : Math.min(100, quotaUsed / Math.max(1, quotaLimit) * 100);
  const sourceName = providerStatus?.source.name ?? health?.watch.source ?? 'Otakudesu';
  const providerName = providerStatus?.source.provider ?? health?.watch.provider ?? 'Sanka Vollerei';

  return (
    <section className="container home-status" aria-labelledby="service-status-title">
      <div className="status-head">
        <div>
          <p className="section-index">Status layanan</p>
          <h2 id="service-status-title">API dan data.</h2>
          <p className="status-intro">Pantau koneksi API, sumber data, dan kuota penyedia secara langsung.</p>
        </div>
        <span className={`status-live is-${apiStatus.phase}`} role="status" aria-live="polite">
          <i aria-hidden="true" />
          {liveLabel}
          {online && apiStatus.ms !== null ? <b>{apiStatus.ms} ms</b> : null}
        </span>
      </div>

      <div className="status-grid">
        <div className="status-item">
          <span className="status-label"><Activity size={13} /> Koneksi API</span>
          <strong className="status-value">{checking ? 'Memeriksa…' : online ? 'Normal' : 'Gangguan'}</strong>
          <span className="status-note">{online ? `${apiStatus.ms ?? '—'} ms dari /api/health` : 'Menunggu respons dari server'}</span>
        </div>
        <div className="status-item">
          <span className="status-label"><Database size={13} /> Sumber data</span>
          <strong className="status-value">{sourceName}</strong>
          <span className="status-note">{providerName} · data tayangan</span>
        </div>
        <div className="status-item">
          <span className="status-label"><Gauge size={13} /> Kuota penyedia</span>
          <strong className="status-value">{quotaUsed === null ? '—' : `${quotaUsed} / ${quotaLimit}`}</strong>
          <span className="status-note">permintaan per menit</span>
          <span className="status-meter" aria-hidden="true"><span style={{ width: `${quotaPercent}%` }} /></span>
        </div>
        <div className="status-item">
          <span className="status-label"><Layers3 size={13} /> Simpanan</span>
          <strong className="status-value">{providerStatus ? providerStatus.cacheEntries : '—'}</strong>
          <span className="status-note">{providerStatus ? `${providerStatus.artworkIndex} indeks gambar` : 'Menunggu status server'}</span>
        </div>
        <div className="status-item">
          <span className="status-label"><ListFilter size={13} /> Katalog</span>
          <strong className="status-value">{ongoingCount + completedCount} judul</strong>
          <span className="status-note">{ongoingCount} tayang · {completedCount} tamat{health ? ` · +${health.catalog.titles} arsip` : ''}</span>
        </div>
        <div className="status-item">
          <span className="status-label"><Clock3 size={13} /> Cek terakhir</span>
          <strong className="status-value">{checkedLabel}</strong>
          <span className="status-note">Diperbarui otomatis tiap 60 detik</span>
        </div>
      </div>

      <details className="status-details">
        <summary>Rincian sistem</summary>
        <div className="status-detail-grid">
          <span><b>Layanan</b> {health ? `${health.service} v${health.version}` : '—'}</span>
          <span><b>Waktu aktif</b> {health ? formatUptime(health.uptime) : '—'}</span>
          <span><b>Status API</b> {health ? health.status : '—'}</span>
          <span><b>Penyedia</b> {providerName}</span>
          <span><b>Sumber hulu</b> {providerStatus ? providerStatus.source.apiUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : '—'}</span>
          <span><b>Arsip</b> {health ? `${health.catalog.source} · ${health.catalog.titles} judul` : '—'}</span>
          <span><b>Simpanan</b> {providerStatus ? `${providerStatus.cacheEntries} entri` : '—'}</span>
          <span><b>Indeks gambar</b> {providerStatus ? providerStatus.artworkIndex : '—'}</span>
          <span><b>Pemutar</b> server pihak ketiga</span>
          <span><b>Akun</b> tidak wajib</span>
        </div>
      </details>

      <div className="status-foot">
        <p>Data dari penyedia bisa berubah sewaktu-waktu. Video tetap disajikan server pihak ketiga.</p>
        <div className="status-foot-links">
          <Link to="/developers">Detail API <ArrowRight size={12} /></Link>
          <Link to="/tentang">Cara kerja <ArrowRight size={12} /></Link>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  useDocumentTitle('Nonton Anime Sub Indo Tanpa Ribet');
  const home = useApi((signal) => api.otaku.home(signal), []);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [apiStatus, setApiStatus] = useState<{ phase: 'checking' | 'online' | 'offline'; ms: number | null }>({ phase: 'checking', ms: null });
  const [health, setHealth] = useState<ServiceHealth | null>(null);
  const [providerStatus, setProviderStatus] = useState<OtakuServiceStatus | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const watchHistory = useWatchHistory();
  const heroRef = useRef<HTMLElement>(null);
  const [wideViewport, setWideViewport] = useState(() =>
    typeof window === 'undefined' ? true : window.matchMedia('(min-width: 901px)').matches,
  );

  usePageSeo({
    title: 'Nonton Anime Sub Indo Tanpa Ribet — ReogNime',
    description: 'Nonton anime subtitle Indonesia di ReogNime: jadwal tayang, anime tamat, genre, dan pencarian judul. Nonton sub indo ringan tanpa ribet.',
    image: '/og-reognime-2026.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOME_FAQ.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  });

  useEffect(() => {
    let active = true;
    let controller: AbortController | null = null;

    const ping = async () => {
      controller?.abort();
      controller = new AbortController();
      const startedAt = performance.now();
      const [healthResult, statusResult] = await Promise.allSettled([
        fetch(API_HEALTH_URL, { cache: 'no-store', signal: controller.signal }).then(async (response) => {
          if (!response.ok) throw new Error(`Health HTTP ${response.status}`);
          return (await response.json()) as { data: ServiceHealth };
        }),
        api.otaku.status(controller.signal),
      ]);
      const ms = Math.round(performance.now() - startedAt);
      if (!active) return;

      const nextHealth = healthResult.status === 'fulfilled' ? healthResult.value.data : null;
      const nextProvider = statusResult.status === 'fulfilled' ? statusResult.value.data : null;
      setHealth(nextHealth);
      setProviderStatus(nextProvider);
      setLastChecked(new Date());
      setApiStatus({
        phase: nextHealth?.status === 'ok' ? 'online' : 'offline',
        ms: nextHealth ? ms : null,
      });
    };

    void ping();
    const initialRefresh = window.setTimeout(ping, 2_500);
    const timer = window.setInterval(ping, 60_000);
    return () => {
      active = false;
      controller?.abort();
      window.clearTimeout(initialRefresh);
      window.clearInterval(timer);
    };
  }, []);

  const ongoing = home.data?.data.ongoing ?? [];
  const completed = home.data?.data.completed ?? [];
  const features = useMemo(() => {
    const pool = [home.data?.data.featured, ...ongoing, ...completed].filter(Boolean) as typeof ongoing;
    const unique = pool.filter((item, index, list) => list.findIndex((candidate) => candidate.slug === item.slug) === index);
    // Landscape banners make a much calmer full-bleed stage than an upscaled portrait.
    // Keep the provider's featured item when it has one; otherwise prefer banner-ready series.
    return unique
      .sort((left, right) => Number(Boolean(right.banner)) - Number(Boolean(left.banner)))
      .slice(0, 4);
  }, [home.data?.data.featured, ongoing, completed]);
  const feature = features[active] ?? ongoing[0] ?? completed[0] ?? null;

  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px)');
    const update = () => setWideViewport(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const hdUrl = useHdArtwork(wideViewport ? feature?.title : null);

  useEffect(() => {
    if (active >= features.length) setActive(0);
  }, [active, features.length]);

  useEffect(() => {
    if (paused || features.length < 2) return;
    // Auto-advance only where the pager is visible, so phones and tablets
    // never get a hero that changes underneath them without a control.
    if (!window.matchMedia('(min-width: 1181px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % features.length);
    }, 7600);
    return () => window.clearTimeout(timer);
  }, [active, features.length, paused]);

  const search = (event: FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/search?q=${encodeURIComponent(value)}` : '/search');
  };

  if (home.loading) return <HomeSkeleton />;

  if (home.error) {
    return (
      <div className="container error-page">
        <p className="eyebrow">ReogNime / tidak tersedia</p>
        <h1>Data belum bisa dimuat.</h1>
        <p>{home.error}</p>
        <div className="empty-actions">
          <button className="button button-primary" onClick={home.reload}>Coba lagi</button>
          <Link to="/developers" className="button button-quiet">Status API</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="watch-page home-watch-page">
      <section
        ref={heroRef}
        className={`cinema-hero ${paused ? 'is-paused' : ''}`}
        onPointerMove={(event) => {
          if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          event.currentTarget.style.setProperty('--hero-tilt-x', `${(x * 2.2).toFixed(2)}deg`);
          event.currentTarget.style.setProperty('--hero-tilt-y', `${(-y * 2.2).toFixed(2)}deg`);
          event.currentTarget.style.setProperty('--hero-shift-x', `${(x * 9).toFixed(2)}px`);
          event.currentTarget.style.setProperty('--hero-shift-y', `${(y * 7).toFixed(2)}px`);
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty('--hero-tilt-x', '0deg');
          event.currentTarget.style.setProperty('--hero-tilt-y', '0deg');
          event.currentTarget.style.setProperty('--hero-shift-x', '0px');
          event.currentTarget.style.setProperty('--hero-shift-y', '0px');
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
        }}
        aria-label="Sorotan anime"
      >
        <div className="cinema-motion" aria-hidden="true">
          {feature ? (
            <div
              key={feature.slug}
              className="cinema-backdrop is-active"
              style={{
                '--cinema-banner': `url(${mediaUrl(hdUrl || feature.banner || feature.poster)})`,
                '--cinema-poster': `url(${mediaUrl(feature.poster || feature.banner)})`,
                animationDuration: '20s',
              } as CSSProperties}
            />
          ) : null}
          <div className="cinema-aurora cinema-aurora-a" />
          <div className="cinema-aurora cinema-aurora-b" />
          <div className="cinema-speedlines" />
        </div>
        <div className="cinema-shade" aria-hidden="true" />
        <div className="cinema-grain" aria-hidden="true" />
        <ReogMotif className="cinema-motif" />

        <div className="container cinema-layout">
          <div className="cinema-copy" key={feature?.slug ?? 'fallback'}>
            <div className="cinema-kicker">
              <span className="cinema-live"><span className="marquee-dot" /> Sedang tayang</span>
              {feature?.genres?.[0]?.name ? <span>{feature.genres[0].name}</span> : null}
              <span>{feature?.type ?? 'Anime'}</span>
            </div>

            {feature ? (
              <>
                <h1>{feature.title}</h1>
                <div className="cinema-meta">
                  {feature.score !== null ? <span className="cinema-score">★ {feature.score.toFixed(1)}</span> : null}
                  {feature.episodes !== null ? <span>{feature.episodes} episode</span> : null}
                  {feature.releaseDay ? <span>{dayLabel(feature.releaseDay)}</span> : null}
                  {feature.studios?.[0] ? <span>{feature.studios[0]}</span> : null}
                </div>
                <p className="cinema-synopsis">
                  {feature.synopsis?.[0]
                    ? truncate(feature.synopsis[0], 235)
                    : 'Subtitle Indonesia, daftar episode lengkap, dan pilihan server pemutar.'}
                </p>
                <div className="cinema-actions">
                  <Link to={`/watch/anime/${feature.slug}`} className="cinema-primary">
                    <Play size={16} fill="currentColor" /> Tonton sekarang
                  </Link>
                  <Link to="/schedule" className="cinema-secondary">
                    <CalendarDays size={15} /> Jadwal rilis
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1>Nonton anime, <span>nggak usah ribet.</span></h1>
                <p className="cinema-synopsis">
                  Katalog tayang dan tamat, jadwal mingguan, dan pemutar episode. Cari judulnya, atau pilih dari daftar di bawah.
                </p>
              </>
            )}
          </div>

          {feature ? (
            <div className="cinema-art">
              <div className="cinema-orbit" aria-hidden="true" />
              <div className="cinema-poster">
                <OtakuPoster title={feature.title} poster={feature.poster} eager />
                {feature.score !== null ? <span className="cinema-score-tag">★ {feature.score.toFixed(1)}</span> : null}
                <span className="cinema-sub-tag">Sub Indo</span>
              </div>
              <span className="cinema-art-note">{feature && hdUrl ? 'HD · ' : ''}Pilihan tayang / {String(active + 1).padStart(2, '0')}</span>
            </div>
          ) : null}
        </div>

        <div className="container cinema-dock">
          <div className="cinema-tools">
            <p className="cinema-tagline">Nonton anime, <em>nggak usah ribet.</em></p>
            <form className="cinema-search" onSubmit={search}>
              <Search size={18} strokeWidth={1.8} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari judul atau genre"
                aria-label="Cari anime"
                type="search"
              />
              <button type="submit">Cari</button>
            </form>
            <nav className="cinema-quick" aria-label="Jelajahi katalog">
              <Link to="/ongoing">Tayang <span>{ongoing.length}</span></Link>
              <Link to="/completed">Tamat <span>{completed.length}</span></Link>
              <Link to="/genres">Genre</Link>
              <Link to="/top">Peringkat</Link>
              <Link to="/all">Semua anime</Link>
              <Link to="/schedule">Jadwal</Link>
            </nav>
          </div>

          {features.length > 1 ? (
            <div className="cinema-pager" aria-label="Anime tayang pilihan">
              {features.map((item, index) => (
                <button
                  key={item.slug}
                  type="button"
                  className={index === active ? 'is-active' : ''}
                  onClick={() => setActive(index)}
                  aria-label={`Sorotan ${item.title}`}
                  aria-current={index === active}
                >
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span className="cinema-pager-line"><span /></span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {watchHistory.items.length > 0 ? (
        <div className="container home-continue-wrap">
          <Reveal className="home-continue" delay={15}>
            <div className="home-continue-head">
              <div>
                <p className="section-index">Lanjutkan</p>
                <h2>Terakhir ditonton</h2>
              </div>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  if (window.confirm('Hapus seluruh riwayat tontonan?')) watchHistory.clear();
                }}
              >
                Hapus riwayat
              </button>
            </div>
            <div className="home-continue-grid">
              {watchHistory.items.map((item) => (
                <article className="continue-card" key={item.animeSlug}>
                  <Link
                    to={`/watch/episode/${item.episodeSlug}`}
                    className="continue-link"
                    aria-label={`Lanjutkan ${item.animeTitle}`}
                  >
                    <OtakuPoster title={item.animeTitle} poster={item.poster} className="continue-poster" />
                    <div className="continue-copy">
                      <strong>{item.animeTitle}</strong>
                      <small>{formatRelativeTime(item.watchedAt)}</small>
                    </div>
                  </Link>
                  <button
                    type="button"
                    className="continue-remove"
                    onClick={() => watchHistory.remove(item.episodeSlug)}
                    aria-label={`Hapus ${item.animeTitle} dari riwayat`}
                  >
                    <X size={13} />
                  </button>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      ) : null}

      <ServiceStatus
        apiStatus={apiStatus}
        health={health}
        providerStatus={providerStatus}
        lastChecked={lastChecked}
        ongoingCount={ongoing.length}
        completedCount={completed.length}
      />

      <div className="container home-marquee-wrap">
        <TitleMarquee items={ongoing.slice(0, 9)} />
      </div>

      <div className="container watch-content home-watch-content">
        {ongoing.length > 0 && (
          <Reveal className="watch-section" delay={20}>
            <CatalogHead
              index="01 — Tayang"
              title={<>Sedang <em>tayang.</em></>}
              description={`${ongoing.length} seri dengan subtitle Indonesia baru, langsung dari feed mingguan.`}
              to="/ongoing"
              action="Semua tayang"
            />
            <div className="watch-grid">
              {ongoing.map((anime, index) => (
                <OtakuCard key={anime.slug} anime={anime} eager={index < 5} />
              ))}
            </div>
          </Reveal>
        )}

        {completed.length > 0 && (
          <Reveal className="watch-section" delay={40}>
            <CatalogHead
              index="02 — Tamat"
              title={<>Baru <em>tamat.</em></>}
              description={`${completed.length} seri yang sudah selesai, siap ditonton sampai akhir.`}
              to="/completed"
              action="Semua tamat"
            />
            <div className="watch-grid">
              {completed.map((anime) => <OtakuCard key={anime.slug} anime={anime} />)}
            </div>
          </Reveal>
        )}

        <Reveal className="home-browse" delay={30}>
          <div className="home-browse-head">
            <p className="section-index">03 — Jelajahi</p>
            <h2>Jelajahi <em>katalog.</em></h2>
            <p>Cari lewat indeks, genre, atau jadwal tayang.</p>
          </div>
          <div className="home-browse-grid">
            <Link to="/all" className="home-browse-card">
              <span className="home-browse-index">01</span>
              <ListFilter size={22} />
              <div>
                <h3>Semua anime, A–Z</h3>
                <p>Daftar lengkap berdasarkan judul.</p>
              </div>
              <ArrowRight size={17} />
            </Link>
            <Link to="/genres" className="home-browse-card">
              <span className="home-browse-index">02</span>
              <Compass size={22} />
              <div>
                <h3>Pilih genre</h3>
                <p>Dari aksi sampai horor, semua ada.</p>
              </div>
              <ArrowRight size={17} />
            </Link>
            <Link to="/schedule" className="home-browse-card">
              <span className="home-browse-index">03</span>
              <CalendarDays size={22} />
              <div>
                <h3>Jadwal minggu ini</h3>
                <p>Tanggal rilis dari daftar provider.</p>
              </div>
              <ArrowRight size={17} />
            </Link>
          </div>
        </Reveal>

        <Reveal className="home-archive-cta" delay={20}>
          <div>
            <p className="section-index">Arsip ReogNime</p>
            <h3>Arsip dan daftar tontonan.</h3>
            <p>Katalog tambahan dan daftar pribadi, tanpa perlu akun.</p>
          </div>
          <div className="home-archive-actions">
            <Link to="/archive" className="text-link">Buka arsip <ChevronRight size={14} /></Link>
            <Link to="/library" className="text-link">Daftar saya <Sparkles size={13} /></Link>
          </div>
        </Reveal>

        <Reveal className="home-faq" delay={20}>
          <div className="home-faq-head">
            <p className="section-index">Pertanyaan</p>
            <h2>Pertanyaan umum.</h2>
          </div>
          <div className="home-faq-list">
            {HOME_FAQ.map((item) => (
              <details key={item.question} className="home-faq-item">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </Reveal>

        <p className="watch-attribution">
          ReogNime tidak menghosting atau mengunggah file video.
        </p>
      </div>
    </div>
  );
}
