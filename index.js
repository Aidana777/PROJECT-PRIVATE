const API_KEY = "8c8e1a50-6322-4135-8875-5d40a5420d86";
const API_URL_POPULAR =
  "https://kinopoiskapiunofficial.tech/api/v2.2/films/top?type=TOP_100_POPULAR_FILMS&page=1";
const API_URL_SEARCH =
  "https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=";

getMovies(API_URL_POPULAR);

async function getMovies(url) {
  const moviesEl = document.querySelector(".movies");
  try {
    const resp = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      },
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const respData = await resp.json();
    showMovies(respData);
  } catch (err) {
    console.error("Failed to fetch movies:", err);
    if (moviesEl) {
      moviesEl.innerHTML = "";
      const msgEl = document.createElement("div");
      msgEl.className = "movies__message";
      msgEl.textContent = "Не удалось загрузить фильмы. Попробуйте позже.";
      moviesEl.appendChild(msgEl);
    }
  }
}

function getClassByRate(vote) {
  const raw = String(vote).trim();
  const numericVote = raw.endsWith("%")
    ? parseFloat(raw) / 10
    : parseFloat(raw);

  if (Number.isNaN(numericVote)) {
    return "orange";
  }
  if (numericVote >= 7) {
    return "green";
  } else if (numericVote > 5) {
    return "orange";
  } else {
    return "red";
  }
}

function showMovies(data) {
  const moviesEl = document.querySelector(".movies");
  if (!moviesEl) return;

  moviesEl.innerHTML = "";

  const films = Array.isArray(data?.films) ? data.films : [];
  let renderedCount = 0;

  films.forEach((movie) => {
    const title = movie.nameRu || movie.nameEn || movie.nameOriginal || "";
    if (!title) {
      return;
    }
    renderedCount += 1;

    const movieEl = document.createElement("div");
    movieEl.classList.add("movie");

    const coverInner = document.createElement("div");
    coverInner.className = "movie__cover-inner";

    const img = document.createElement("img");
    img.src = movie.posterUrlPreview || movie.posterUrl || "";
    img.className = "movie__cover";
    img.alt = title;

    const darkened = document.createElement("div");
    darkened.className = "movie__cover--darkened";

    coverInner.appendChild(img);
    coverInner.appendChild(darkened);

    const info = document.createElement("div");
    info.className = "movie__info";

    const titleEl = document.createElement("div");
    titleEl.className = "movie__title";
    titleEl.textContent = title;

    const categoryEl = document.createElement("div");
    categoryEl.className = "movie__category";
    categoryEl.textContent = (movie.genres || [])
      .map((genre) => genre.genre)
      .filter(Boolean)
      .join(", ");

    info.appendChild(titleEl);
    info.appendChild(categoryEl);

    if (movie.rating && movie.rating !== "null") {
      const ratingEl = document.createElement("div");
      ratingEl.className = `movie__average movie__average--${getClassByRate(
        movie.rating
      )}`;
      ratingEl.textContent = movie.rating;
      info.appendChild(ratingEl);
    }

    movieEl.appendChild(coverInner);
    movieEl.appendChild(info);
    moviesEl.appendChild(movieEl);
  });

  if (renderedCount === 0) {
    const msgEl = document.createElement("div");
    msgEl.className = "movies__message";
    msgEl.textContent = "Фильмы не найдены.";
    moviesEl.appendChild(msgEl);
  }
}

const form = document.querySelector("form");
const search = document.querySelector(".header__search");

if (form && search) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const query = search.value.trim();
    if (query) {
      const apiSearchUrl = `${API_URL_SEARCH}${encodeURIComponent(query)}`;
      getMovies(apiSearchUrl);
      search.value = "";
    }
  });
}

