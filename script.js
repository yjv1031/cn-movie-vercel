const API_KEY = "8ee67b55093563d20ed462a2cf3b5af0";
const API_URL = `https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`;
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const FALLBACK_IMG = "https://placehold.co/500x750/101522/f6f7fb?text=No+Image";

const statusEl = document.getElementById("status");
const movieGridEl = document.getElementById("movieGrid");
const cardTemplate = document.getElementById("movieCardTemplate");
const reloadBtn = document.getElementById("reloadBtn");
const searchInput = document.getElementById("searchInput");

let allMovies = [];

function formatDate(dateStr) {
  if (!dateStr) return "Release: unknown";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Release: unknown";
  return `Release: ${date.toLocaleDateString("ko-KR")}`;
}

function getOverviewText(overview) {
  const text = (overview || "").trim();
  return text.length > 0 ? text : "No overview available.";
}

function clearGrid() {
  movieGridEl.innerHTML = "";
}

function buildMovieCard(movie, index) {
  const node = cardTemplate.content.firstElementChild.cloneNode(true);

  const poster = node.querySelector(".poster");
  const voteBadge = node.querySelector(".vote-badge");
  const title = node.querySelector(".title");
  const meta = node.querySelector(".meta");
  const overview = node.querySelector(".overview");

  const posterUrl = movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : FALLBACK_IMG;

  poster.src = posterUrl;
  poster.alt = `${movie.title} poster`;
  poster.onerror = () => {
    poster.src = FALLBACK_IMG;
  };

  voteBadge.textContent = `TMDB ${Number(movie.vote_average || 0).toFixed(1)}`;
  title.textContent = movie.title || "Untitled";
  meta.textContent = `${formatDate(movie.release_date)} | Popularity: ${Math.round(movie.popularity || 0)}`;
  overview.textContent = getOverviewText(movie.overview);

  node.style.animationDelay = `${Math.min(index * 0.04, 0.45)}s`;

  return node;
}

function renderMovies(movies) {
  clearGrid();

  if (!movies.length) {
    statusEl.textContent = "No movies found.";
    return;
  }

  const fragment = document.createDocumentFragment();
  movies.forEach((movie, index) => {
    fragment.appendChild(buildMovieCard(movie, index));
  });

  movieGridEl.appendChild(fragment);
  statusEl.textContent = `${movies.length} movies loaded.`;
}

function filterMovies(query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return allMovies;

  return allMovies.filter((movie) => {
    const title = (movie.title || "").toLowerCase();
    return title.includes(normalized);
  });
}

async function fetchMovies() {
  statusEl.textContent = "Loading movies...";
  reloadBtn.disabled = true;

  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    allMovies = Array.isArray(data.results) ? data.results : [];
    renderMovies(filterMovies(searchInput.value));
  } catch (error) {
    clearGrid();
    statusEl.textContent = `Could not load movies. ${error.message}`;
  } finally {
    reloadBtn.disabled = false;
  }
}

reloadBtn.addEventListener("click", fetchMovies);
searchInput.addEventListener("input", () => {
  renderMovies(filterMovies(searchInput.value));
});

fetchMovies();
