const apiKey = 'ab760d56';
const YOUTUBE_API_KEY = 'AIzaSyDzy4FLG4XDHyW7JMa_sHb6NOJMAUoAnkY';

function buildWatchLinks(title, year, imdbID) {
  const encodedTitle = encodeURIComponent(`${title} ${year || ''}`.trim());
  return [
    {
      label: 'IMDb',
      icon: 'fa-brands fa-imdb',
      url: `https://www.imdb.com/title/${imdbID}/`
    },
    {
      label: 'JustWatch',
      icon: 'fa-solid fa-tv',
      url: `https://www.justwatch.com/us/search?q=${encodedTitle}`
    },
    {
      label: 'Reelgood',
      icon: 'fa-solid fa-clapperboard',
      url: `https://reelgood.com/search?q=${encodedTitle}`
    },
    {
      label: 'Google/YouTube',
      icon: 'fa-brands fa-google',
      url: `https://www.google.com/search?q=${encodedTitle}+where+to+watch`
    }
  ];
}

async function searchMedia() {
  const query = document.getElementById('movieSearch').value.trim();
  const mediaType = document.getElementById('mediaType').value;
  const resultsContainer = document.getElementById('movieResults');

  if (query.length < 2) {
    resultsContainer.innerHTML = '<p>Please enter at least 2 characters.</p>';
    return;
  }

  const typeParam = mediaType ? `&type=${mediaType}` : '';

  try {
    const response = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}${typeParam}&apikey=${apiKey}`);
    const data = await response.json();

    if (data.Response === 'True') {
      displayResults(data.Search);
    } else {
      resultsContainer.innerHTML = '<p>No titles found. Try another search.</p>';
    }
  } catch (error) {
    console.error('Search error:', error);
    resultsContainer.innerHTML = '<p>Could not fetch results. Please try again.</p>';
  }

  document.getElementById('movieSearch').blur();
}

function displayResults(titles) {
  const resultsContainer = document.getElementById('movieResults');
  resultsContainer.innerHTML = '';
  resultsContainer.style.display = 'grid';
  resultsContainer.style.gridTemplateColumns = window.innerWidth >= 768 ? 'repeat(auto-fill, minmax(140px, 1fr))' : 'repeat(auto-fill, minmax(120px, 1fr))';
  resultsContainer.style.gap = '16px';

  titles.forEach((item) => {
    const card = document.createElement('div');
    card.classList.add('movie-card');

    const links = buildWatchLinks(item.Title, item.Year, item.imdbID)
      .map((link) => `<a href="${link.url}" target="_blank" rel="noopener noreferrer"><i class="${link.icon}"></i> ${link.label}</a>`)
      .join('');

    card.innerHTML = `
      <img src="${item.Poster !== 'N/A' ? item.Poster : 'https://via.placeholder.com/220x320?text=No+Image'}" alt="${item.Title}">
      <div class="movie-info">
        <h3>${item.Title}</h3>
        <p>${item.Year} • ${item.Type}</p>
        <div class="link-row">
          <button class="mini-btn" onclick="event.stopPropagation(); getTitleDetails('${item.imdbID}')">Details</button>
        </div>
        <div class="watch-links">${links}</div>
      </div>
    `;

    card.onclick = () => getTitleDetails(item.imdbID);
    resultsContainer.appendChild(card);
  });
}

async function getTitleDetails(imdbID) {
  const response = await fetch(`https://www.omdbapi.com/?i=${imdbID}&apikey=${apiKey}`);
  const title = await response.json();
  displayTitleDetails(title);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function displayTitleDetails(title) {
  const resultsContainer = document.getElementById('movieResults');
  const links = buildWatchLinks(title.Title, title.Year, title.imdbID)
    .map((link) => `<a class="provider-link" href="${link.url}" target="_blank" rel="noopener noreferrer"><i class="${link.icon}"></i> ${link.label}</a>`)
    .join('');

  resultsContainer.style.display = 'block';
  resultsContainer.style.gridTemplateColumns = '';
  resultsContainer.style.gap = '';

  resultsContainer.innerHTML = `
    <div class="movie-details">
      <img src="${title.Poster !== 'N/A' ? title.Poster : 'https://via.placeholder.com/220x320?text=No+Image'}" alt="${title.Title}">
      <div class="movie-info">
        <h2>${title.Title} (${title.Year})</h2>
        <p><strong>Type:</strong> ${title.Type || 'N/A'}</p>
        <p><strong>Genre:</strong> ${title.Genre || 'N/A'}</p>
        <p><strong>Plot:</strong> ${title.Plot || 'N/A'}</p>
        <p><strong>Actors:</strong> ${title.Actors || 'N/A'}</p>
        <p><strong>Runtime:</strong> ${title.Runtime || 'N/A'}</p>
        <p><strong>IMDb Rating:</strong> ${title.imdbRating || 'N/A'} / 10</p>
        <p><strong>Released:</strong> ${title.Released || 'N/A'}</p>

        <h3>Where to watch</h3>
        <p class="helper-text">Provider catalogs vary by region. These links use US search pages.</p>
        <div class="providers">${links}</div>
      </div>
    </div>

    <div class="buttons">
      <button class="back-button" onclick="searchMedia()"><i class="fa-solid fa-arrow-left"></i> Back to results</button>
      <button onclick="showTrailer('${(title.Title || '').replace(/'/g, "\\'")}')"><i class="fa-solid fa-video"></i> Trailer</button>
    </div>
  `;
}

async function showTrailer(title) {
  const query = encodeURIComponent(`${title} trailer`);
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&key=${YOUTUBE_API_KEY}&maxResults=1`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      alert('No trailer found.');
      return;
    }

    const videoId = data.items[0].id.videoId;
    const embedURL = `https://www.youtube.com/embed/${videoId}?autoplay=1`;

    const modal = document.createElement('div');
    modal.classList.add('modal');
    modal.innerHTML = `
      <div class="modal-content">
        <span class="close-button" onclick="closeModal()">&times;</span>
        <div class="iframe-container">
          <iframe src="${embedURL}" frameborder="0" allowfullscreen allow="autoplay"></iframe>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  } catch (error) {
    console.error('Error loading trailer:', error);
    alert('Something went wrong loading the trailer.');
  }
}

function closeModal() {
  const modal = document.querySelector('.modal');
  if (modal) modal.remove();
}

function clearSearchBox() {
  document.getElementById('movieSearch').value = '';
  document.getElementById('movieSearch').focus();
}

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('movieSearch');

  searchInput.value = '';
  searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      searchMedia();
    }
  });
});
