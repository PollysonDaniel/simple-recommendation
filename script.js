// ============================================
// CINEMATCH AI - PROFESSIONAL RECOMMENDATION SYSTEM
// Content-Based Filtering with Enhanced Algorithm
// ============================================

// Movie Database (Expanded)
const movies = [
    { id: 1, title: "Inception", year: 2010, director: "Christopher Nolan", genres: ["Action", "Sci-Fi", "Thriller"], features: ["mind-bending", "heist", "dreams"], rating: 8.8 },
    { id: 2, title: "The Dark Knight", year: 2008, director: "Christopher Nolan", genres: ["Action", "Crime", "Drama"], features: ["superhero", "dark", "joker"], rating: 9.0 },
    { id: 3, title: "Interstellar", year: 2014, director: "Christopher Nolan", genres: ["Adventure", "Drama", "Sci-Fi"], features: ["space", "time travel", "emotional"], rating: 8.6 },
    { id: 4, title: "The Matrix", year: 1999, director: "Wachowski Sisters", genres: ["Action", "Sci-Fi"], features: ["virtual reality", "philosophical", "bullet time"], rating: 8.7 },
    { id: 5, title: "Pulp Fiction", year: 1994, director: "Quentin Tarantino", genres: ["Crime", "Drama"], features: ["non-linear", "cult classic", "dialogue"], rating: 8.9 },
    { id: 6, title: "Forrest Gump", year: 1994, director: "Robert Zemeckis", genres: ["Drama", "Romance"], features: ["heartwarming", "historical", "inspirational"], rating: 8.8 },
    { id: 7, title: "The Shawshank Redemption", year: 1994, director: "Frank Darabont", genres: ["Drama"], features: ["prison", "hope", "friendship"], rating: 9.3 },
    { id: 8, title: "Avengers: Endgame", year: 2019, director: "Russo Brothers", genres: ["Action", "Adventure", "Sci-Fi"], features: ["superhero", "epic", "team-up"], rating: 8.4 },
    { id: 9, title: "Joker", year: 2019, director: "Todd Phillips", genres: ["Crime", "Drama", "Thriller"], features: ["psychological", "dark", "character study"], rating: 8.4 },
    { id: 10, title: "Parasite", year: 2019, director: "Bong Joon-ho", genres: ["Comedy", "Drama", "Thriller"], features: ["social commentary", "twists", "foreign"], rating: 8.6 },
    { id: 11, title: "Spider-Verse", year: 2018, director: "Bob Persichetti", genres: ["Animation", "Action", "Adventure"], features: ["animated", "multiverse", "stylish"], rating: 8.4 },
    { id: 12, title: "The Godfather", year: 1972, director: "Francis Ford Coppola", genres: ["Crime", "Drama"], features: ["mafia", "classic", "family"], rating: 9.2 },
    { id: 13, title: "Gladiator", year: 2000, director: "Ridley Scott", genres: ["Action", "Drama"], features: ["epic", "historical", "revenge"], rating: 8.5 },
    { id: 14, title: "The Social Network", year: 2010, director: "David Fincher", genres: ["Biography", "Drama"], features: ["tech", "dialogue", "fast-paced"], rating: 7.8 },
    { id: 15, title: "Whiplash", year: 2014, director: "Damien Chazelle", genres: ["Drama", "Music"], features: ["intense", "perfection", "jazz"], rating: 8.5 },
    { id: 16, title: "Mad Max: Fury Road", year: 2015, director: "George Miller", genres: ["Action", "Adventure", "Sci-Fi"], features: ["post-apocalyptic", "chase", "practical effects"], rating: 7.8 }
];

// User ratings storage
let userRatings = {};
let filteredMovies = [...movies];

// DOM Elements
let moviesGrid, recommendationsContainer, searchInput, genreFilter, movieCountSpan, ratedCountSpan, recCountSpan;

// Initialize
function init() {
    // Initialize ratings
    movies.forEach(movie => {
        if (userRatings[movie.id] === undefined) {
            userRatings[movie.id] = 0;
        }
    });
    
    // Get DOM elements
    moviesGrid = document.getElementById('moviesGrid');
    recommendationsContainer = document.getElementById('recommendationsContainer');
    searchInput = document.getElementById('searchMovies');
    genreFilter = document.getElementById('genreFilter');
    movieCountSpan = document.getElementById('movieCount');
    ratedCountSpan = document.getElementById('ratedCount');
    recCountSpan = document.getElementById('recCount');
    
    // Update stats
    updateStats();
    
    // Render movies
    renderMovies();
    
    // Setup event listeners
    document.getElementById('getRecommendationsBtn').addEventListener('click', () => renderRecommendations());
    document.getElementById('resetBtn').addEventListener('click', resetRatings);
    document.getElementById('sampleRatingsBtn')?.addEventListener('click', loadSampleRatings);
    
    if (searchInput) searchInput.addEventListener('input', filterMovies);
    if (genreFilter) genreFilter.addEventListener('change', filterMovies);
}

// Render movies grid
function renderMovies() {
    if (!moviesGrid) return;
    
    moviesGrid.innerHTML = filteredMovies.map(movie => `
        <div class="movie-card" data-movie-id="${movie.id}">
            <div class="movie-header">
                <span class="movie-title">${movie.title}</span>
                <span class="movie-year">(${movie.year})</span>
            </div>
            <div class="movie-genres">
                ${movie.genres.map(g => `<span class="genre-tag">${g}</span>`).join('')}
            </div>
            <div class="rating-area">
                <div class="stars" data-movie-id="${movie.id}">
                    ${[1, 2, 3, 4, 5].map(star => `
                        <span class="star ${userRatings[movie.id] >= star ? 'active' : ''}" data-value="${star}">★</span>
                    `).join('')}
                </div>
                <span class="rating-badge">${userRatings[movie.id] > 0 ? userRatings[movie.id] + '/5' : 'Not rated'}</span>
            </div>
        </div>
    `).join('');
    
    // Add star click events
    document.querySelectorAll('.stars').forEach(starsContainer => {
        const movieId = parseInt(starsContainer.dataset.movieId);
        
        starsContainer.querySelectorAll('.star').forEach(star => {
            star.addEventListener('click', (e) => {
                e.stopPropagation();
                const ratingValue = parseInt(star.dataset.value);
                userRatings[movieId] = ratingValue;
                renderMovies();
                updateStats();
            });
        });
    });
}

// Filter movies by search and genre
function filterMovies() {
    const searchTerm = searchInput?.value.toLowerCase() || '';
    const selectedGenre = genreFilter?.value || 'all';
    
    filteredMovies = movies.filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchTerm);
        const matchesGenre = selectedGenre === 'all' || movie.genres.includes(selectedGenre);
        return matchesSearch && matchesGenre;
    });
    
    renderMovies();
}

// Calculate similarity between movies
function calculateSimilarity(movie1, movie2) {
    let score = 0;
    const weights = { genre: 3, director: 2.5, year: 1, feature: 1.5 };
    
    // Genre similarity
    const commonGenres = movie1.genres.filter(g => movie2.genres.includes(g));
    score += commonGenres.length * weights.genre;
    
    // Director similarity
    if (movie1.director === movie2.director) {
        score += weights.director;
    }
    
    // Year similarity (within 5 years)
    if (Math.abs(movie1.year - movie2.year) <= 5) {
        score += weights.year;
    }
    
    // Feature similarity
    const commonFeatures = movie1.features.filter(f => movie2.features.includes(f));
    score += commonFeatures.length * weights.feature;
    
    return score;
}

// Get recommendations
function getRecommendations() {
    const likedMovies = movies.filter(movie => userRatings[movie.id] >= 3);
    
    if (likedMovies.length === 0) return [];
    
    const recommendations = [];
    
    for (const movie of movies) {
        if (userRatings[movie.id] > 0) continue;
        
        let totalScore = 0;
        
        for (const likedMovie of likedMovies) {
            const similarity = calculateSimilarity(movie, likedMovie);
            const ratingWeight = userRatings[likedMovie.id] / 5;
            totalScore += similarity * ratingWeight;
        }
        
        const finalScore = (totalScore / likedMovies.length) * (movie.rating / 10);
        
        if (finalScore > 0) {
            recommendations.push({ ...movie, matchScore: finalScore });
        }
    }
    
    recommendations.sort((a, b) => b.matchScore - a.matchScore);
    return recommendations.slice(0, 8);
}

// Render recommendations
function renderRecommendations() {
    const recommendations = getRecommendations();
    
    if (!recommendationsContainer) return;
    
    if (recommendations.length === 0) {
        recommendationsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎬</div>
                <h3>No Recommendations Yet</h3>
                <p>Rate at least 3 movies (3+ stars) to get personalized recommendations</p>
                <button id="sampleRatingsBtn" class="btn btn-outline">📊 Load Sample Ratings</button>
            </div>
        `;
        document.getElementById('sampleRatingsBtn')?.addEventListener('click', loadSampleRatings);
        if (recCountSpan) recCountSpan.textContent = '0';
        return;
    }
    
    recommendationsContainer.innerHTML = recommendations.map((rec, index) => `
        <div class="recommendation-card" style="animation-delay: ${index * 0.05}s">
            <div class="rec-header">
                <span class="rec-title">${rec.title} (${rec.year})</span>
                <span class="match-score">${Math.round(rec.matchScore * 12)}% Match</span>
            </div>
            <div class="rec-genres">
                ${rec.genres.map(g => `<span class="genre-tag">${g}</span>`).join('')}
            </div>
            <div class="rec-reason">
                🎬 ${rec.director} • ⭐ IMDb ${rec.rating}/10
            </div>
        </div>
    `).join('');
    
    if (recCountSpan) recCountSpan.textContent = recommendations.length;
}

// Reset all ratings
function resetRatings() {
    movies.forEach(movie => { userRatings[movie.id] = 0; });
    renderMovies();
    renderRecommendations();
    updateStats();
}

// Load sample ratings for demo
function loadSampleRatings() {
    const sampleRatings = {
        1: 5,  // Inception
        2: 5,  // Dark Knight
        3: 4,  // Interstellar
        4: 5,  // Matrix
        5: 4   // Pulp Fiction
    };
    
    Object.entries(sampleRatings).forEach(([id, rating]) => {
        userRatings[parseInt(id)] = rating;
    });
    
    renderMovies();
    renderRecommendations();
    updateStats();
}

// Update statistics
function updateStats() {
    const ratedCount = movies.filter(m => userRatings[m.id] > 0).length;
    if (movieCountSpan) movieCountSpan.textContent = movies.length;
    if (ratedCountSpan) ratedCountSpan.textContent = ratedCount;
}

// Start the app
init();