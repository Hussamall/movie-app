const { createApp } = Vue;

createApp({
  data() {
    return {
      apiKey: '6c9c2669d3065c9fd5b3a21a6e768158',
      apiUrl: 'https://api.themoviedb.org/3',
      imageBase: 'https://image.tmdb.org/t/p/w500',
      movies: [],
      genres: [],
      selectedMovie: null,
      selectedGenre: '',
      searchQuery: '',
      sortOrder: 'asc', // Neu
      trailerLink: null,
      watchedMovies: [],
      page: 1
    };
  },
  mounted() {
    this.loadWatchedMovies();
    this.fetchGenres();
    this.fetchMovies();
  },
  watch: {
    searchQuery() {
      this.resetAndFetch();
    },
    selectedGenre() {
      this.resetAndFetch();
    },
    sortOrder() {
      this.sortMovies();
    }
  },
  methods: {
    resetAndFetch() {
      this.page = 1;
      this.movies = [];
      this.trailerLink = null;
      this.fetchMovies();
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
      } else {
        this.watchedMovies.splice(index, 1);
      }
      this.saveWatchedMovies();
    },
    isWatched(movieId) {
      return this.watchedMovies.includes(movieId);
    },
    async fetchGenres() {
      try {
        const res = await fetch(`${this.apiUrl}/genre/movie/list?api_key=${this.apiKey}&language=en-US`);
        const data = await res.json();
        this.genres = data.genres.sort((a, b) => a.name.localeCompare(b.name));
      } catch (err) {
        console.error('Error fetching genres:', err);
      }
    },
    async fetchMovies() {
      let endpoint = '';

      if (this.searchQuery.trim()) {
        endpoint = `/search/movie?api_key=${this.apiKey}&language=en-US&query=${this.searchQuery.trim()}&page=${this.page}`;
      } else if (this.selectedGenre) {
        endpoint = `/discover/movie?api_key=${this.apiKey}&language=en-US&with_genres=${this.selectedGenre}&page=${this.page}`;
      } else {
        endpoint = `/movie/popular?api_key=${this.apiKey}&language=en-US&page=${this.page}`;
      }

      try {
        const res = await fetch(this.apiUrl + endpoint);
        const data = await res.json();
        if (this.page === 1) {
          this.movies = data.results;
        } else {
         this.movies.push(...data.results);
        }
        this.sortMovies(); // sortieren nach jedem Fetch
      } catch (err) {
        console.error('Error fetching movies:', err);
      }
    },
    searchMovies() {
      this.resetAndFetch();
    },
    randomMovie() {
  if (this.movies.length === 0) {
    alert("Keine Filme für das gewählte Genre gefunden.");
    return;
  }
  const randomIndex = Math.floor(Math.random() * this.movies.length);
  const movie = this.movies[randomIndex];
  this.showDetails(movie);
},
    sortMovies() {
      this.movies.sort((a, b) => {
        const titleA = a.title?.toLowerCase() || '';
        const titleB = b.title?.toLowerCase() || '';
        if (this.sortOrder === 'asc') {
          return titleA.localeCompare(titleB);
        } else {
          return titleB.localeCompare(titleA);
        }
      });
    },
    loadMore() {
      this.page++;
      this.fetchMovies();
    },
    searchMovies() {
      this.resetAndFetch();
    },
    getImageUrl(path) {
      return path ? `${this.imageBase}${path}` : 'https://via.placeholder.com/500x750?text=No+Image';
    },
    async showDetails(movie) {
      this.selectedMovie = movie;
      const trailer = await this.fetchTrailer(movie.id);
      this.trailerLink = trailer?.viewUrl || null;
    },
    async fetchTrailer(movieId) {
      try {
        const response = await fetch(`${this.apiUrl}/movie/${movieId}/videos?api_key=${this.apiKey}&language=en-US`);
        const data = await response.json();
        const trailer = data.results.find(video => video.type === 'Trailer' && video.site === 'YouTube')
          || data.results.find(video => video.site === 'YouTube');
        if (!trailer) {
          return null;
        }
        return {
          viewUrl: `https://www.youtube.com/watch?v=${trailer.key}`
        };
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
      return movie.genre_ids
        .map(id => this.genreNameById(id))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
    },
    formatRating(value) {
      return value != null ? value.toFixed(1) : 'N/A';
    }
  }
}).mount('body');
