let allResults = [];
let filteredResults = [];
let currentFilter = 'all';
let nextPageToken = '';
let prevPageToken = '';
let currentQuery = '';

const FILTER_KEYWORDS = {
  official: ['official', 'oficiel', 'vevo', 'music video', 'mv', 'official audio'],
  live: ['live', 'en vivo', 'concierto', 'concert', 'session', 'acoustic', 'performance'],
  cover: ['cover', 'versión', 'version', 'covers', 'remake'],
  lyrics: ['lyrics', 'letra', 'lyric', 'con letra', 'with lyrics']
};

function fmt(n) {
  if (!n) return '';
  n = parseInt(n);
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toString();
}

function parseDuration(iso) {
  if (!iso) return '';
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '';
  const h = parseInt(m[1] || 0);
  const mn = parseInt(m[2] || 0);
  const s = parseInt(m[3] || 0);
  if (h) return h + ':' + String(mn).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return mn + ':' + String(s).padStart(2, '0');
}

function showError(msg) {
  const el = document.getElementById('errorMsg');
  el.textContent = msg;
  el.classList.add('visible');
}

function hideError() {
  document.getElementById('errorMsg').classList.remove('visible');
}

function setFilter(f, btn) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilter();
}

function applyFilter() {
  if (currentFilter === 'all') {
    filteredResults = [...allResults];
  } else {
    const words = FILTER_KEYWORDS[currentFilter] || [];
    filteredResults = allResults.filter(item => {
      const text = (item.snippet.title + ' ' + item.snippet.channelTitle).toLowerCase();
      return words.some(w => text.includes(w));
    });
  }
  renderGrid();
}

async function doSearch(pageToken = '') {
  const key = document.getElementById('apiKey').value.trim();
  const q = pageToken ? currentQuery : document.getElementById('searchInput').value.trim();
  const order = document.getElementById('orderSelect').value;

  if (!key) { showError('Por favor ingresa tu API Key de YouTube.'); return; }
  if (!q) { showError('Escribe algo para buscar.'); return; }

  hideError();
  currentQuery = q;

  document.getElementById('loading').classList.add('visible');
  document.getElementById('resultsSection').style.display = 'none';
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('filterRow').style.display = 'none';

  try {
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('videoCategoryId', '10');
    searchUrl.searchParams.set('maxResults', '24');
    searchUrl.searchParams.set('q', q);
    searchUrl.searchParams.set('order', order);
    searchUrl.searchParams.set('key', key);
    if (pageToken) searchUrl.searchParams.set('pageToken', pageToken);

    const searchRes = await fetch(searchUrl.toString());
    const searchData = await searchRes.json();

    if (searchData.error) {
      showError('Error de API: ' + searchData.error.message);
      document.getElementById('loading').classList.remove('visible');
      document.getElementById('emptyState').style.display = 'block';
      return;
    }

    nextPageToken = searchData.nextPageToken || '';
    prevPageToken = searchData.prevPageToken || '';

    const ids = searchData.items.map(i => i.id.videoId).join(',');

    const detailUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
    detailUrl.searchParams.set('part', 'contentDetails,statistics');
    detailUrl.searchParams.set('id', ids);
    detailUrl.searchParams.set('key', key);

    const detailRes = await fetch(detailUrl.toString());
    const detailData = await detailRes.json();

    const detailMap = {};
    (detailData.items || []).forEach(v => { detailMap[v.id] = v; });

    allResults = searchData.items.map(item => ({
      ...item,
      details: detailMap[item.id.videoId] || {}
    }));

    currentFilter = 'all';
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-btn').classList.add('active');
    filteredResults = [...allResults];

    document.getElementById('loading').classList.remove('visible');
    document.getElementById('resultsSection').style.display = 'block';
    document.getElementById('filterRow').style.display = 'flex';
    document.getElementById('resultsLabel').textContent = `Resultados para "${q}"`;
    document.getElementById('resultsCount').textContent =
      (searchData.pageInfo?.totalResults || 0).toLocaleString() + ' videos';

    renderGrid();
    renderPagination();

  } catch (e) {
    showError('Error de red. Verifica tu API key y conexión a internet.');
    document.getElementById('loading').classList.remove('visible');
    document.getElementById('emptyState').style.display = 'block';
  }
}

function renderGrid() {
  const grid = document.getElementById('grid');

  if (!filteredResults.length) {
    grid.innerHTML = '<div class="no-filter-results">No hay resultados para este filtro. Prueba con otro.</div>';
    return;
  }

  grid.innerHTML = filteredResults.map(item => {
    const vid = item.id.videoId;
    const title = escapeHtml(item.snippet.title);
    const channel = escapeHtml(item.snippet.channelTitle);
    const thumb = item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url || '';
    const dur = parseDuration(item.details?.contentDetails?.duration);
    const views = fmt(item.details?.statistics?.viewCount);
    const likes = fmt(item.details?.statistics?.likeCount);

    return `
      <div class="card" data-vid="${vid}" onclick="playVideo('${vid}', this)">
        <div class="thumb-wrap">
          <img src="${thumb}" alt="${title}" loading="lazy" />
          <div class="play-overlay"><i class="ti ti-player-play"></i></div>
          ${dur ? `<div class="duration-badge">${dur}</div>` : ''}
        </div>
        <div class="card-body">
          <div class="card-title">${title}</div>
          <div class="card-channel">${channel}</div>
          <div class="card-stats">
            ${views ? `<span class="stat"><i class="ti ti-eye"></i>${views}</span>` : ''}
            ${likes ? `<span class="stat"><i class="ti ti-heart"></i>${likes}</span>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');
}

function renderPagination() {
  const pg = document.getElementById('pagination');
  let html = '';
  if (prevPageToken) {
    html += `<button onclick="doSearch('${prevPageToken}')"><i class="ti ti-arrow-left"></i> Anterior</button>`;
  }
  if (nextPageToken) {
    html += `<button onclick="doSearch('${nextPageToken}')">Siguiente <i class="ti ti-arrow-right"></i></button>`;
  }
  pg.innerHTML = html;
}

let ytPlayer = null;
let ytReady = false;

window.onYouTubeIframeAPIReady = function() {
  ytReady = true;
};

function playVideo(vid, card) {
  document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
  card.classList.add('active');

  const item = allResults.find(i => i.id.videoId === vid);
  if (!item) return;

  const pc = document.getElementById('playerCard');
  pc.classList.add('visible');

  document.getElementById('playerTitle').textContent = item.snippet.title;
  document.getElementById('playerChannel').textContent = item.snippet.channelTitle;
  document.getElementById('playerLink').href = `https://www.youtube.com/watch?v=${vid}`;

  const views = fmt(item.details?.statistics?.viewCount);
  document.getElementById('playerViews').textContent = views ? views + ' vistas' : '';

  if (ytPlayer && ytReady) {
    ytPlayer.loadVideoById(vid);
    ytPlayer.playVideo();
  } else {
    const container = document.getElementById('playerIframe');
    container.innerHTML = '';
    const div = document.createElement('div');
    div.id = 'yt-player-div';
    container.appendChild(div);

    if (window.YT && window.YT.Player) {
      ytReady = true;
      createPlayer(vid);
    } else {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
      window.onYouTubeIframeAPIReady = function() {
        ytReady = true;
        createPlayer(vid);
      };
    }
  }

  pc.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function createPlayer(vid) {
  ytPlayer = new YT.Player('yt-player-div', {
    width: '100%',
    height: '360',
    videoId: vid,
    playerVars: { autoplay: 1, rel: 0, modestbranding: 1 },
    events: {
      onReady: e => e.target.playVideo()
    }
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') doSearch();
});
