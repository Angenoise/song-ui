import { useEffect, useMemo, useState } from 'react';

const DEFAULT_API_BASE_URL = 'https://song-api-yhhn.onrender.com';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '');
const SONGS_ENDPOINT = `${API_BASE_URL}/delacruz/songs`;

const FALLBACK_SONGS = [
  {
    id: 1,
    title: 'One',
    artist: 'U2',
    album: 'Achtung Baby',
    genre: 'Rock',
    url: 'https://www.youtube.com/watch?v=ftjEcrrf7r0',
  },
  {
    id: 2,
    title: 'Sometimes',
    artist: 'Britney Spears',
    album: '...Baby One More Time',
    genre: 'Pop',
    url: 'https://www.youtube.com/watch?v=t0bPrt69rag',
  },
  {
    id: 3,
    title: 'Ligaya',
    artist: 'Eraserheads',
    album: 'Ultraelectromagneticpop!',
    genre: 'OPM',
    url: 'https://www.youtube.com/watch?v=XibB-5BPdrY',
  },
];

function normalizeSong(song) {
  return {
    id: song.id,
    title: song.title?.trim() || 'Untitled song',
    artist: song.artist?.trim() || 'Unknown artist',
    album: song.album?.trim() || 'Unknown album',
    genre: song.genre?.trim() || 'Unknown genre',
    url: song.url?.trim() || '',
  };
}

function isYouTubeUrl(url) {
  return /(?:youtube\.com|youtu\.be)/i.test(url || '');
}

function toYouTubeEmbedUrl(url) {
  if (!url) {
    return '';
  }

  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const videoId = parsed.pathname.replace('/', '');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
    }

    if (parsed.hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
    }
  } catch {
    return '';
  }

  return '';
}

function formatCount(value) {
  return new Intl.NumberFormat().format(value);
}

export default function App() {
  const [songs, setSongs] = useState([]);
  const [activeSongId, setActiveSongId] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadSongs() {
      setStatus('loading');
      setError('');

      try {
        const response = await fetch(SONGS_ENDPOINT);
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const payload = await response.json();
        const list = Array.isArray(payload) ? payload : [];
        const normalized = list.map(normalizeSong);

        if (ignore) {
          return;
        }

        if (normalized.length > 0) {
          setSongs(normalized);
          setActiveSongId((currentId) => currentId ?? normalized[0].id);
          setStatus('ready');
          return;
        }

        setSongs(FALLBACK_SONGS.map(normalizeSong));
        setActiveSongId((currentId) => currentId ?? FALLBACK_SONGS[0].id);
        setStatus('fallback');
      } catch (fetchError) {
        if (ignore) {
          return;
        }

        setSongs(FALLBACK_SONGS.map(normalizeSong));
        setActiveSongId((currentId) => currentId ?? FALLBACK_SONGS[0].id);
        setStatus('fallback');
        setError(fetchError instanceof Error ? fetchError.message : 'Unable to reach the API.');
      }
    }

    loadSongs();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredSongs = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) {
      return songs;
    }

    return songs.filter((song) => {
      return [song.title, song.artist, song.album, song.genre].some((field) =>
        field.toLowerCase().includes(term),
      );
    });
  }, [search, songs]);

  useEffect(() => {
    if (filteredSongs.length === 0) {
      return;
    }

    const stillVisible = filteredSongs.some((song) => song.id === activeSongId);
    if (!stillVisible) {
      setActiveSongId(filteredSongs[0].id);
    }
  }, [activeSongId, filteredSongs]);

  const activeSong = filteredSongs.find((song) => song.id === activeSongId) ?? filteredSongs[0] ?? songs[0];
  const totalGenres = new Set(songs.map((song) => song.genre)).size;
  const totalArtists = new Set(songs.map((song) => song.artist)).size;
  const hasVideo = activeSong ? isYouTubeUrl(activeSong.url) : false;
  const embedUrl = activeSong ? toYouTubeEmbedUrl(activeSong.url) : '';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-mark">S</div>
          <h1>Song UI</h1>
          <p className="sidebar-copy">
            Browse the catalog, feature a song, and search by title, artist, album, or genre.
          </p>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <a href="#library">Library</a>
          <a href="#featured">Featured</a>
          <a href="#catalog">Catalog</a>
        </nav>

        <div className="sidebar-stats">
          <div>
            <span>{formatCount(songs.length)}</span>
            <small>Songs</small>
          </div>
          <div>
            <span>{formatCount(totalArtists)}</span>
            <small>Artists</small>
          </div>
          <div>
            <span>{formatCount(totalGenres)}</span>
            <small>Genres</small>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <section className="topbar" id="library">
          <div>
            <p className="eyebrow">Render-ready React UI</p>
            <h2>Search and showcase your song catalog.</h2>
          </div>

          <div className="search-box">
            <input
              type="search"
              placeholder="Search title, artist, album, or genre"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </section>

        <section className="hero-grid" id="featured">
          <div className="hero-copy">
            <p className="hero-kicker">Compatible with {SONGS_ENDPOINT}</p>
            <h3>{activeSong ? activeSong.title : 'Loading your best track'}</h3>
            <p className="hero-description">
              {activeSong
                ? `${activeSong.artist} • ${activeSong.album} • ${activeSong.genre}`
                : 'Fetching songs from your backend now.'}
            </p>

            <div className="hero-pills">
              <span>{status === 'ready' ? 'Live data' : status === 'fallback' ? 'Fallback data' : 'Loading'}</span>
              <span>{formatCount(filteredSongs.length)} visible</span>
              <span>{activeSong?.url ? 'Has media URL' : 'No media URL'}</span>
            </div>

            {error ? <p className="error-banner">{error}</p> : null}
          </div>

          <div className="feature-card">
            <div className="feature-card-head">
              <div>
                <p>Featured track</p>
                <h4>{activeSong?.title || 'No song selected'}</h4>
              </div>
              {activeSong?.url ? (
                <a href={activeSong.url} target="_blank" rel="noreferrer">
                  Open source
                </a>
              ) : null}
            </div>

            <div className="media-frame">
              {activeSong?.url ? (
                hasVideo && embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={activeSong.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <audio controls src={activeSong.url} />
                )
              ) : (
                <div className="media-placeholder">
                  <span>Use the url field in your API to point to audio or YouTube media.</span>
                </div>
              )}
            </div>

            <div className="feature-meta">
              <div>
                <small>Artist</small>
                <strong>{activeSong?.artist || 'Unknown'}</strong>
              </div>
              <div>
                <small>Album</small>
                <strong>{activeSong?.album || 'Unknown'}</strong>
              </div>
              <div>
                <small>Genre</small>
                <strong>{activeSong?.genre || 'Unknown'}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="catalog-shell" id="catalog">
          <div className="catalog-header">
            <div>
              <p className="eyebrow">Recommended</p>
              <h3>{search ? 'Filtered results' : 'All songs'}</h3>
            </div>
            <p>{formatCount(filteredSongs.length)} results</p>
          </div>

          <div className="song-grid">
            {filteredSongs.length === 0 ? (
              <div className="empty-state">
                <h4>No matches found</h4>
                <p>Try a different search term or clear the search box.</p>
              </div>
            ) : (
              filteredSongs.map((song) => {
                const active = song.id === activeSong?.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    className={`song-card${active ? ' active' : ''}`}
                    onClick={() => setActiveSongId(song.id)}
                  >
                    <div className="song-card-chip">{song.genre}</div>
                    <h4>{song.title}</h4>
                    <p>{song.artist}</p>
                    <small>{song.album}</small>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
