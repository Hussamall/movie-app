const { createApp } = Vue;

const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 500 750">' +
  '<rect width="100%" height="100%" fill="#1b1f2a"/>' +
  '<text x="50%" y="50%" fill="#5b6275" font-family="sans-serif" font-size="32" text-anchor="middle">Kein Bild</text></svg>'
);

createApp({
  data() {
    return {
      apiKey: '6c9c2669d3065c9fd5b3a21a6e768158',
      apiUrl: 'https://api.themoviedb.org/3',
      imageBase: 'https://image.tmdb.org/t/p/',
      movies: [],
      genres: [],
      selectedMovie: null,
      selectedGenre: '',
      searchQuery: '',
      sortOrder: 'asc',
      trailerLink: null,
      trailerLoading: false,
      watchedMovies: [],
      wishlist: [],
      showWishlist: false,
      page: 1,
      totalPages: 1,
      loading: false,
      error: null,
      requestId: 0,
      debounceTimer: null
    };
  },
  computed: {
    // TMDB-Suche kennt keinen Genre-Filter, deshalb wird bei Suche + Genre hier gefiltert.
    visibleMovies() {
      const genre = Number(this.selectedGenre);
      if (this.showWishlist) {
        const query = this.searchQuery.trim().toLowerCase();
        return this.sortByTitle(this.wishlist.filter(m =>
          (!genre || m.genre_ids?.includes(genre)) && (m.title || '').toLowerCase().includes(query)
        ));
      }
      if (this.searchQuery.trim() && genre) {
        return this.movies.filter(m => m.genre_ids?.includes(genre));
      }
      return this.movies;
    },
    hasMore() {
      return !this.showWishlist && this.page < this.totalPages;
    }
  },
  mounted() {
    this.loadWatchedMovies();
    this.loadWishlist();
    this.fetchGenres();
    this.fetchMovies();
    document.addEventListener('keydown', this.onKeydown);
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKeydown);
  },
  watch: {
    searchQuery() {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => this.resetAndFetch(), 400);
    },
    selectedGenre() {
      this.resetAndFetch();
    },
    sortOrder() {
      this.sortMovies();
    },
    selectedMovie(movie) {
      document.body.classList.toggle('no-scroll', !!movie);
    }
  },
  methods: {
    onKeydown(e) {
      if (e.key === 'Escape' && this.selectedMovie) this.closeDetails();
    },
    resetAndFetch() {
      clearTimeout(this.debounceTimer);
      this.page = 1;
      this.totalPages = 1;
      this.movies = [];
      this.fetchMovies();
    },
    searchNow() {
      this.resetAndFetch();
    },
    loadWatchedMovies() {
      try {
        const saved = localStorage.getItem('watchedMovies');
        this.watchedMovies = saved ? JSON.parse(saved) : [];
      } catch (err) {
        console.error('Error loading watched movies:', err);
        this.watchedMovies = [];
      }
    },
    saveWatchedMovies() {
      localStorage.setItem('watchedMovies', JSON.stringify(this.watchedMovies));
    },
    toggleWatched(movieId) {
      const index = this.watchedMovies.indexOf(movieId);
      if (index === -1) {
        this.watchedMovies.push(movieId);
        // Gesehen heißt: Wunsch erfüllt.
        this.removeFromWishlist(movieId);
      } else {
        this.watchedMovies.splice(index, 1);
      }
      this.saveWatchedMovies();
    },
    isWatched(movieId) {
      return this.watchedMovies.includes(movieId);
    },
    loadWishlist() {
      try {
        const saved = JSON.parse(localStorage.getItem('wishlist'));
        this.wishlist = Array.isArray(saved) ? saved.filter(m => m && m.id) : [];
      } catch (err) {
        console.error('Error loading wishlist:', err);
        this.wishlist = [];
      }
    },
    saveWishlist() {
      localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
    },
    // Speichert die Filmdaten mit, damit die Liste ohne neue Anfrage und offline funktioniert.
    toggleWishlist(movie) {
      if (this.isWished(movie.id)) {
        this.removeFromWishlist(movie.id);
        return;
      }
      const { id, title, poster_path, backdrop_path, genre_ids, vote_average, release_date, overview } = movie;
      this.wishlist.push({ id, title, poster_path, backdrop_path, genre_ids, vote_average, release_date, overview });
      this.saveWishlist();
    },
    removeFromWishlist(movieId) {
      if (!this.isWished(movieId)) return;
      this.wishlist = this.wishlist.filter(m => m.id !== movieId);
      this.saveWishlist();
    },
    isWished(movieId) {
      return this.wishlist.some(m => m.id === movieId);
    },
    async fetchGenres() {
      try {
        const res = await fetch(`${this.apiUrl}/genre/movie/list?api_key=${this.apiKey}&language=en-US`);
        const data = await res.json();
        this.genres = (data.genres || []).sort((a, b) => a.name.localeCompare(b.name));
      } catch (err) {
        console.error('Error fetching genres:', err);
      }
    },
    async fetchMovies() {
      const params = new URLSearchParams({ api_key: this.apiKey, language: 'en-US', page: this.page });
      const query = this.searchQuery.trim();
      let path;
      if (query) {
        path = '/search/movie';
        params.set('query', query);
      } else if (this.selectedGenre) {
        path = '/discover/movie';
        params.set('with_genres', this.selectedGenre);
      } else {
        path = '/movie/popular';
      }

      // Nur die Antwort der neuesten Anfrage verwenden (verhindert veraltete Ergebnisse).
      const id = ++this.requestId;
      this.loading = true;
      this.error = null;
      try {
        const res = await fetch(`${this.apiUrl}${path}?${params}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (id !== this.requestId) return;

        const known = new Set(this.movies.map(m => m.id));
        const fresh = (data.results || []).filter(m => !known.has(m.id));
        this.movies = this.page === 1 ? fresh : [...this.movies, ...fresh];
        this.totalPages = Math.min(data.total_pages || 1, 500);
        this.sortMovies();
      } catch (err) {
        if (id !== this.requestId) return;
        console.error('Error fetching movies:', err);
        this.error = navigator.onLine
          ? 'Filme konnten nicht geladen werden. Bitte später erneut versuchen.'
          : 'Du bist offline – diese Filme sind noch nicht gespeichert.';
      } finally {
        if (id === this.requestId) this.loading = false;
      }
    },
    loadMore() {
      if (this.loading || !this.hasMore) return;
      this.page++;
      this.fetchMovies();
    },
    randomMovie() {
      const list = this.visibleMovies;
      if (list.length === 0) {
        alert('Keine Filme für die aktuelle Auswahl gefunden.');
        return;
      }
      this.showDetails(list[Math.floor(Math.random() * list.length)]);
    },
    sortMovies() {
      this.movies = this.sortByTitle(this.movies);
    },
    sortByTitle(list) {
      const dir = this.sortOrder === 'asc' ? 1 : -1;
      return [...list].sort((a, b) => dir * (a.title || '').toLowerCase().localeCompare((b.title || '').toLowerCase()));
    },
    getImageUrl(path, size = 'w500') {
      return path ? `${this.imageBase}${size}${path}` : PLACEHOLDER;
    },
    async showDetails(movie) {
      this.selectedMovie = movie;
      this.trailerLink = null;
      this.trailerLoading = true;
      const trailer = await this.fetchTrailer(movie.id);
      // Inzwischen anderer Film geöffnet? Dann diesen Trailer verwerfen.
      if (this.selectedMovie !== movie) return;
      this.trailerLink = trailer;
      this.trailerLoading = false;
    },
    closeDetails() {
      this.selectedMovie = null;
      this.trailerLink = null;
      this.trailerLoading = false;
    },
    async fetchTrailer(movieId) {
      try {
        const res = await fetch(`${this.apiUrl}/movie/${movieId}/videos?api_key=${this.apiKey}&language=en-US`);
        const data = await res.json();
        const videos = data.results || [];
        const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube')
          || videos.find(v => v.site === 'YouTube');
        return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
      } catch (err) {
        console.error('Error fetching trailer:', err);
        return null;
      }
    },
    genreNameById(id) {
      const genre = this.genres.find(g => g.id === id);
      return genre ? genre.name : '';
    },
    sortedGenreNames(movie) {
      return (movie.genre_ids || [])
        .map(id => this.genreNameById(id))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
    },
    formatRating(value) {
      return value ? value.toFixed(1) : '–';
    },
    year(date) {
      return date ? date.slice(0, 4) : '';
    },
    formatDate(date) {
      const d = new Date(date);
      return isNaN(d) ? date : d.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' });
    }
  }
}).mount('#app');
