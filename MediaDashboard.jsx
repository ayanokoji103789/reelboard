import React, { useState, useEffect, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";
import { Search, Star, Bookmark, BookmarkCheck, X, Film, Tv, Sparkles, Settings, TrendingUp } from "lucide-react";

/**
 * MEDIA DASHBOARD
 * - Anime data: Jikan API (https://docs.api.jikan.moe/) — free, no key needed
 * - Movies/Series data: TMDB API (https://www.themoviedb.org/documentation/api) — free, requires API key
 *
 * The user must supply their own free TMDB API key (v3 auth) in Settings to see
 * Movies / Series data. Anime works immediately with no key.
 */

const TMDB_IMG = "https://image.tmdb.org/t/p/w342";
const TMDB_BACKDROP = "https://image.tmdb.org/t/p/w780";

const ACCENT = {
  anime: "#5CC8FF",
  movie: "#FF5D3B",
  series: "#FF5D3B",
};

const GENRE_COLORS = ["#FF5D3B", "#5CC8FF", "#FFC857", "#7FE0A8", "#C792EA", "#FF8FB1", "#8A8D96", "#6FCF97"];

// ---------- Rating Reel (signature component) ----------
// Renders a score 0-10 as a vertical "film reel" tick gauge.
function RatingReel({ score, size = "md" }) {
  const ticks = 10;
  const filled = Math.round((score / 10) * ticks);
  const dims = size === "sm" ? { w: 4, h: 10, gap: 2 } : { w: 5, h: 14, gap: 2.5 };
  return (
    <div className="rating-reel" title={`${score?.toFixed ? score.toFixed(1) : score} / 10`}>
      <div className="reel-ticks">
        {Array.from({ length: ticks }).map((_, i) => (
          <span
            key={i}
            className="reel-tick"
            style={{
              width: dims.w,
              height: dims.h,
              marginRight: i === ticks - 1 ? 0 : dims.gap,
              background: i < filled ? "var(--accent)" : "rgba(255,255,255,0.12)",
            }}
          />
        ))}
      </div>
      <span className="reel-score">{score ? score.toFixed(1) : "—"}</span>
    </div>
  );
}

// ---------- Poster Card ----------
function PosterCard({ item, onOpen, onToggleWatch, isWatched }) {
  return (
    <div className="poster-card" style={{ "--accent": ACCENT[item.type] }}>
      <button className="poster-img-wrap" onClick={() => onOpen(item)} aria-label={`View details for ${item.title}`}>
        {item.poster ? (
          <img src={item.poster} alt="" loading="lazy" />
        ) : (
          <div className="poster-fallback">{item.title?.slice(0, 1)}</div>
        )}
        <div className="poster-overlay">
          <RatingReel score={item.score} size="sm" />
        </div>
      </button>
      <div className="poster-meta">
        <button className="poster-title" onClick={() => onOpen(item)}>{item.title}</button>
        <div className="poster-sub">
          <span className="type-pill" style={{ "--accent": ACCENT[item.type] }}>
            {item.type === "anime" ? <Sparkles size={11} /> : item.type === "movie" ? <Film size={11} /> : <Tv size={11} />}
            {item.type}
          </span>
          <span className="poster-year">{item.year || ""}</span>
        </div>
      </div>
      <button
        className={`watch-btn ${isWatched ? "watched" : ""}`}
        onClick={() => onToggleWatch(item)}
        aria-label={isWatched ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isWatched ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
      </button>
    </div>
  );
}

// ---------- Detail Drawer ----------
function DetailDrawer({ item, onClose, onToggleWatch, isWatched }) {
  if (!item) return null;
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" style={{ "--accent": ACCENT[item.type] }} onClick={(e) => e.stopPropagation()}>
        <button className="drawer-close" onClick={onClose} aria-label="Close details"><X size={18} /></button>
        {item.backdrop && (
          <div className="drawer-backdrop-img" style={{ backgroundImage: `url(${item.backdrop})` }} />
        )}
        <div className="drawer-content">
          <span className="type-pill" style={{ "--accent": ACCENT[item.type] }}>
            {item.type === "anime" ? <Sparkles size={11} /> : item.type === "movie" ? <Film size={11} /> : <Tv size={11} />}
            {item.type}
          </span>
          <h2>{item.title}</h2>
          <div className="drawer-meta-row">
            <RatingReel score={item.score} />
            <span className="drawer-year">{item.year}</span>
            {item.genres?.length > 0 && (
              <span className="drawer-genres">{item.genres.slice(0, 3).join(" · ")}</span>
            )}
          </div>
          <p className="drawer-synopsis">{item.synopsis || "No synopsis available."}</p>
          <button className={`watch-btn-full ${isWatched ? "watched" : ""}`} onClick={() => onToggleWatch(item)}>
            {isWatched ? <><BookmarkCheck size={16} /> On your list</> : <><Bookmark size={16} /> Add to watchlist</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Genre Chart ----------
function GenreChart({ items }) {
  const data = useMemo(() => {
    const counts = {};
    items.forEach((it) => (it.genres || []).forEach((g) => (counts[g] = (counts[g] || 0) + 1)));
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, value]) => ({ name, value }));
  }, [items]);

  if (data.length === 0) return null;

  return (
    <div className="genre-chart">
      <h3><TrendingUp size={14} /> Genre breakdown</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={100}
            tick={{ fill: "#8A8D96", fontSize: 11, fontFamily: "var(--font-mono)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{ background: "#1F2229", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#E8E6E1" }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={GENRE_COLORS[i % GENRE_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ---------- Main App ----------
export default function MediaDashboard() {
  const [tab, setTab] = useState("trending"); // trending | anime | movie | series | watchlist
  const [query, setQuery] = useState("");
  const [tmdbKey, setTmdbKey] = useState("");
  const [showSettings, setShowSettings] = useState(!tmdbKey);
  const [watchlist, setWatchlist] = useState([]);
  const [activeItem, setActiveItem] = useState(null);

  const [anime, setAnime] = useState([]);
  const [movies, setMovies] = useState([]);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState({ anime: false, movie: false, series: false });
  const [errors, setErrors] = useState({ anime: null, movie: null, series: null });

  // ---------- Normalizers ----------
  const normalizeAnime = (a) => ({
    id: `anime-${a.mal_id}`,
    type: "anime",
    title: a.title_english || a.title,
    poster: a.images?.jpg?.large_image_url,
    backdrop: a.images?.jpg?.large_image_url,
    score: a.score || 0,
    year: a.year || a.aired?.prop?.from?.year || "",
    genres: (a.genres || []).map((g) => g.name),
    synopsis: a.synopsis,
  });

  const normalizeTmdb = (m, type) => ({
    id: `${type}-${m.id}`,
    type,
    title: m.title || m.name,
    poster: m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null,
    backdrop: m.backdrop_path ? `${TMDB_BACKDROP}${m.backdrop_path}` : null,
    score: m.vote_average || 0,
    year: (m.release_date || m.first_air_date || "").slice(0, 4),
    genres: (m.genre_names || []).filter(Boolean),
    synopsis: m.overview,
  });

  // ---------- TMDB genre map ----------
  const [tmdbGenres, setTmdbGenres] = useState({ movie: {}, tv: {} });

  useEffect(() => {
    if (!tmdbKey) return;
    Promise.all([
      fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${tmdbKey}`).then((r) => r.json()),
      fetch(`https://api.themoviedb.org/3/genre/tv/list?api_key=${tmdbKey}`).then((r) => r.json()),
    ])
      .then(([movieG, tvG]) => {
        const toMap = (arr) => Object.fromEntries((arr || []).map((g) => [g.id, g.name]));
        setTmdbGenres({ movie: toMap(movieG.genres), tv: toMap(tvG.genres) });
      })
      .catch(() => {});
  }, [tmdbKey]);

  const attachGenreNames = useCallback(
    (results, kind) => results.map((m) => ({ ...m, genre_names: (m.genre_ids || []).map((id) => tmdbGenres[kind]?.[id]) })),
    [tmdbGenres]
  );

  // ---------- Fetchers ----------
  const fetchAnime = useCallback(
    async (q) => {
      setLoading((l) => ({ ...l, anime: true }));
      setErrors((e) => ({ ...e, anime: null }));
      try {
        const url = q
          ? `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&limit=18&sfw=true`
          : `https://api.jikan.moe/v4/top/anime?limit=18&filter=bypopularity`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Jikan request failed");
        const json = await res.json();
        setAnime((json.data || []).map(normalizeAnime));
      } catch (e) {
        setErrors((er) => ({ ...er, anime: "Couldn't load anime data. The Jikan API may be rate-limiting — try again shortly." }));
      } finally {
        setLoading((l) => ({ ...l, anime: false }));
      }
    },
    []
  );

  const fetchTmdb = useCallback(
    async (kind, q) => {
      const setData = kind === "movie" ? setMovies : setSeries;
      if (!tmdbKey) {
        setErrors((e) => ({ ...e, [kind]: "needs-key" }));
        return;
      }
      setLoading((l) => ({ ...l, [kind]: true }));
      setErrors((e) => ({ ...e, [kind]: null }));
      try {
        const base = kind === "movie" ? "movie" : "tv";
        const url = q
          ? `https://api.themoviedb.org/3/search/${base}?api_key=${tmdbKey}&query=${encodeURIComponent(q)}`
          : `https://api.themoviedb.org/3/trending/${base}/week?api_key=${tmdbKey}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("TMDB request failed");
        const json = await res.json();
        const withGenres = attachGenreNames(json.results || [], base);
        setData(withGenres.map((m) => normalizeTmdb(m, kind)));
      } catch (e) {
        setErrors((er) => ({ ...er, [kind]: "Couldn't load data. Check your TMDB API key in Settings." }));
      } finally {
        setLoading((l) => ({ ...l, [kind]: false }));
      }
    },
    [tmdbKey, attachGenreNames]
  );

  // initial loads
  useEffect(() => { fetchAnime(""); }, [fetchAnime]);
  useEffect(() => { if (tmdbKey) fetchTmdb("movie", ""); }, [tmdbKey, fetchTmdb]);
  useEffect(() => { if (tmdbKey) fetchTmdb("series", ""); }, [tmdbKey, fetchTmdb]);

  // search trigger
  const runSearch = (e) => {
    e.preventDefault();
    fetchAnime(query);
    if (tmdbKey) {
      fetchTmdb("movie", query);
      fetchTmdb("series", query);
    }
    if (query) setTab("trending");
  };

  const toggleWatch = (item) => {
    setWatchlist((wl) => (wl.find((w) => w.id === item.id) ? wl.filter((w) => w.id !== item.id) : [item, ...wl]));
  };
  const isWatched = (item) => watchlist.some((w) => w.id === item.id);

  const trendingAll = useMemo(() => {
    const merged = [...anime, ...movies, ...series];
    return merged.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 18);
  }, [anime, movies, series]);

  const tabs = [
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "anime", label: "Anime", icon: Sparkles },
    { id: "movie", label: "Movies", icon: Film },
    { id: "series", label: "Series", icon: Tv },
    { id: "watchlist", label: "Watchlist", icon: Bookmark },
  ];

  const currentItems = useMemo(() => {
    switch (tab) {
      case "anime": return anime;
      case "movie": return movies;
      case "series": return series;
      case "watchlist": return watchlist;
      case "trending":
      default: return trendingAll;
    }
  }, [tab, anime, movies, series, watchlist, trendingAll]);

  const currentError = tab === "movie" || tab === "series" ? errors[tab] : tab === "anime" ? errors.anime : null;
  const currentLoading = tab === "movie" || tab === "series" || tab === "anime" ? loading[tab] : false;

  return (
    <div className="app">
      <style>{STYLES}</style>

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">▣</span>
          <span className="brand-name">REELBOARD</span>
        </div>
        <form className="search-form" onSubmit={runSearch}>
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search anime, movies, series…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="clear-btn" onClick={() => { setQuery(""); fetchAnime(""); if (tmdbKey) { fetchTmdb("movie", ""); fetchTmdb("series", ""); } }} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </form>
        <button className="settings-btn" onClick={() => setShowSettings((s) => !s)} aria-label="Settings">
          <Settings size={18} />
        </button>
      </header>

      {showSettings && (
        <div className="settings-panel">
          <div className="settings-row">
            <label htmlFor="tmdb-key">TMDB API key</label>
            <input
              id="tmdb-key"
              type="text"
              placeholder="Paste your free TMDB v3 API key"
              value={tmdbKey}
              onChange={(e) => setTmdbKey(e.target.value)}
            />
            <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer" className="settings-link">Get a free key →</a>
          </div>
          <p className="settings-hint">Anime data loads automatically via the Jikan API — no key needed. Movies and series need a free TMDB key. Your key is kept in this browser session only.</p>
          <button className="settings-close" onClick={() => setShowSettings(false)}>Done</button>
        </div>
      )}

      <nav className="tabbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              <Icon size={15} />
              {t.label}
              {t.id === "watchlist" && watchlist.length > 0 && <span className="tab-count">{watchlist.length}</span>}
            </button>
          );
        })}
      </nav>

      <main className="content">
        {tab !== "watchlist" && <GenreChart items={currentItems} />}

        {currentLoading && <div className="state-msg">Loading…</div>}

        {currentError === "needs-key" && (
          <div className="state-msg state-action">
            Add a free TMDB API key in Settings to see {tab === "movie" ? "movies" : "series"}.
            <button onClick={() => setShowSettings(true)}>Open settings</button>
          </div>
        )}
        {currentError && currentError !== "needs-key" && (
          <div className="state-msg state-error">{currentError}</div>
        )}

        {!currentLoading && tab === "watchlist" && watchlist.length === 0 && (
          <div className="state-msg">Your watchlist is empty. Tap the bookmark icon on any title to add it here.</div>
        )}

        {!currentLoading && currentError !== "needs-key" && currentItems.length === 0 && tab !== "watchlist" && (
          <div className="state-msg">No results found.</div>
        )}

        <div className="grid">
          {currentItems.map((item) => (
            <PosterCard
              key={item.id}
              item={item}
              onOpen={setActiveItem}
              onToggleWatch={toggleWatch}
              isWatched={isWatched(item)}
            />
          ))}
        </div>
      </main>

      <DetailDrawer
        item={activeItem}
        onClose={() => setActiveItem(null)}
        onToggleWatch={toggleWatch}
        isWatched={activeItem ? isWatched(activeItem) : false}
      />

      <footer className="footer">
        Anime data from Jikan (MyAnimeList). Movie & series data from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
      </footer>
    </div>
  );
}

// ---------- Styles ----------
const STYLES = `
:root {
  --bg: #15171C;
  --card: #1F2229;
  --text: #E8E6E1;
  --muted: #8A8D96;
  --accent: #FF5D3B;
  --font-display: 'Oswald', 'Archivo Narrow', sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Roboto Mono', monospace;
}
* { box-sizing: border-box; }
.app {
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  min-height: 100vh;
  padding-bottom: 40px;
}
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

.topbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  position: sticky;
  top: 0;
  background: rgba(21,23,28,0.92);
  backdrop-filter: blur(8px);
  z-index: 10;
}
.brand { display: flex; align-items: center; gap: 8px; font-family: var(--font-display); font-weight: 600; letter-spacing: 0.12em; font-size: 16px; }
.brand-mark { color: var(--accent); font-size: 18px; }
.search-form { flex: 1; max-width: 480px; display: flex; align-items: center; gap: 8px; background: var(--card); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 8px 12px; }
.search-form input { flex: 1; background: none; border: none; outline: none; color: var(--text); font-size: 14px; font-family: var(--font-body); }
.search-icon { color: var(--muted); flex-shrink: 0; }
.clear-btn { background: none; border: none; color: var(--muted); cursor: pointer; display: flex; }
.settings-btn { background: var(--card); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 8px; color: var(--muted); cursor: pointer; display: flex; }
.settings-btn:hover, .settings-btn:focus-visible { color: var(--text); }

.settings-panel { padding: 16px 20px; background: var(--card); border-bottom: 1px solid rgba(255,255,255,0.06); }
.settings-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.settings-row label { font-family: var(--font-mono); font-size: 12px; color: var(--muted); white-space: nowrap; }
.settings-row input { flex: 1; min-width: 200px; background: var(--bg); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 8px 10px; color: var(--text); font-size: 13px; font-family: var(--font-mono); }
.settings-link { color: var(--accent); font-size: 12px; text-decoration: none; white-space: nowrap; }
.settings-hint { color: var(--muted); font-size: 12px; margin: 10px 0 0; line-height: 1.5; }
.settings-close { margin-top: 10px; background: rgba(255,255,255,0.06); border: none; color: var(--text); padding: 6px 14px; border-radius: 8px; font-size: 12px; cursor: pointer; }

.tabbar { display: flex; gap: 4px; padding: 12px 20px 0; overflow-x: auto; }
.tab {
  display: flex; align-items: center; gap: 6px;
  background: none; border: none; color: var(--muted);
  font-family: var(--font-display); font-size: 13px; letter-spacing: 0.04em; text-transform: uppercase;
  padding: 10px 14px; cursor: pointer; border-bottom: 2px solid transparent; white-space: nowrap;
}
.tab.active { color: var(--text); border-bottom-color: var(--accent); }
.tab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.tab-count { background: var(--accent); color: #15171C; font-family: var(--font-mono); font-size: 10px; border-radius: 999px; padding: 1px 6px; }

.content { padding: 16px 20px; max-width: 1280px; margin: 0 auto; }

.genre-chart { background: var(--card); border-radius: 14px; padding: 16px; margin-bottom: 16px; border: 1px solid rgba(255,255,255,0.05); }
.genre-chart h3 { display: flex; align-items: center; gap: 6px; font-family: var(--font-display); font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin: 0 0 8px; font-weight: 500; }

.state-msg { color: var(--muted); padding: 40px 0; text-align: center; font-size: 14px; }
.state-action { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.state-action button { background: var(--accent); border: none; color: #15171C; font-weight: 600; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; }
.state-error { color: #FF8FB1; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; }

.poster-card { position: relative; display: flex; flex-direction: column; }
.poster-img-wrap { position: relative; display: block; width: 100%; aspect-ratio: 2/3; border-radius: 10px; overflow: hidden; border: none; padding: 0; cursor: pointer; background: var(--card); }
.poster-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s ease; }
.poster-img-wrap:hover img, .poster-img-wrap:focus-visible img { transform: scale(1.04); }
.poster-img-wrap:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.poster-fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 32px; color: var(--muted); }
.poster-overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 8px; background: linear-gradient(transparent, rgba(0,0,0,0.75)); display: flex; justify-content: flex-end; }

.poster-meta { padding: 8px 2px 0; }
.poster-title { background: none; border: none; color: var(--text); font-size: 13px; font-weight: 600; text-align: left; padding: 0; cursor: pointer; line-height: 1.3; display: block; }
.poster-title:hover, .poster-title:focus-visible { color: var(--accent); }
.poster-sub { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
.poster-year { font-family: var(--font-mono); font-size: 11px; color: var(--muted); }

.type-pill { display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-mono); font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent); border: 1px solid var(--accent); border-radius: 999px; padding: 2px 7px; }

.watch-btn { position: absolute; top: 8px; right: 8px; background: rgba(21,23,28,0.7); border: none; border-radius: 8px; color: var(--text); padding: 6px; cursor: pointer; backdrop-filter: blur(4px); }
.watch-btn.watched, .watch-btn:hover { color: var(--accent); }
.watch-btn:focus-visible { outline: 2px solid var(--accent); }

.rating-reel { display: flex; align-items: center; gap: 6px; background: rgba(21,23,28,0.65); border-radius: 6px; padding: 3px 6px; }
.reel-ticks { display: flex; align-items: flex-end; }
.reel-tick { display: block; border-radius: 1px; }
.reel-score { font-family: var(--font-mono); font-size: 11px; color: var(--text); }

.drawer-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; justify-content: flex-end; z-index: 50; }
.drawer { width: min(420px, 100%); background: var(--card); height: 100%; overflow-y: auto; position: relative; }
.drawer-close { position: absolute; top: 12px; right: 12px; background: rgba(21,23,28,0.7); border: none; color: var(--text); border-radius: 8px; padding: 6px; cursor: pointer; z-index: 2; }
.drawer-backdrop-img { width: 100%; aspect-ratio: 16/9; background-size: cover; background-position: center; }
.drawer-content { padding: 20px; }
.drawer-content h2 { font-family: var(--font-display); font-size: 24px; margin: 8px 0 12px; }
.drawer-meta-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.drawer-year { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }
.drawer-genres { font-size: 12px; color: var(--muted); }
.drawer-synopsis { font-size: 14px; line-height: 1.6; color: #C9C7C2; }
.watch-btn-full { display: flex; align-items: center; gap: 8px; margin-top: 16px; background: var(--accent); color: #15171C; border: none; border-radius: 10px; padding: 10px 16px; font-weight: 600; cursor: pointer; font-size: 13px; }
.watch-btn-full.watched { background: rgba(255,255,255,0.08); color: var(--text); }

.footer { text-align: center; color: var(--muted); font-size: 11px; padding: 24px 20px 0; font-family: var(--font-mono); }

@media (max-width: 640px) {
  .topbar { flex-wrap: wrap; }
  .search-form { order: 3; flex-basis: 100%; }
}
`;
