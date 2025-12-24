// Catalog Helper Functions
function loadBeatsToCatalog() {
  const beats = JSON.parse(localStorage.getItem("beats")) || []

  if (beats.length === 0) {
    console.warn("[Catalog] No beats found in localStorage")
    return
  }

  const parent = document.querySelector(".beats-grid")
  if (!parent) {
    console.error("[Catalog] Beats grid container not found")
    return
  }

  // Clear existing content
  parent.innerHTML = ""

  // Create beat cards
  beats.forEach(beat => {
    const card = createBeatCard(beat)
    parent.appendChild(card)
  })

  console.log(`[Catalog] Loaded ${beats.length} beats to catalog`)
}

function createBeatCard(beat) {
  const card = document.createElement("div")
  card.className = "beat-card"
  card.dataset.beatId = beat.id

  // Set producer nickname
  let artist = "hatred"

  card.innerHTML = `
    <img src="${beat.cover_image || './public/beat-preview.jpg'}" alt="${beat.title}" class="beat-cover" onerror="this.src='./public/beat-preview.jpg'">
    <div class="beat-info">
        <h3 class="beat-title">${beat.title}</h3>
        <p class="beat-artist">${artist}</p>
        <div class="beat-genre-bpm">
            <span class="beat-genre">${beat.genre}</span> • <span class="beat-bpm">${beat.bpm} BPM</span>
        </div>
        <div class="beat-price">${beat.price.toFixed(2).replace('.', ',')} $</div>
        <div class="beat-actions">
            <button class="btn btn-outline play-btn" onclick="playBeat(${beat.id})">
                ▶ Играть
            </button>
            <button class="btn btn-primary" onclick="addToCart(${beat.id})">
                В корзину
            </button>
        </div>
    </div>
  `

  return card
}

// Initialize catalog when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("[Catalog] Initializing catalog helper")

  // Load beats after api.js has loaded data
  loadBeatsToCatalog()

  // Also try again after potential api load
  setTimeout(() => {
    loadBeatsToCatalog()
  }, 2000) // Give more time for api.js to load data
})

// Check for beats periodically until loaded
let beatsCheckInterval = setInterval(() => {
  const beats = JSON.parse(localStorage.getItem("beats")) || []
  if (beats.length > 0) {
    loadBeatsToCatalog()
    clearInterval(beatsCheckInterval)
    console.log("[Catalog] Beats loaded successfully")
  }
}, 500)

// Filter and sort beats
function filterBeats() {
  const beats = JSON.parse(localStorage.getItem("beats")) || []
  if (beats.length === 0) return

  let filtered = [...beats]

  // Search filter
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()
  if (searchTerm) {
    filtered = filtered.filter(beat =>
      beat.title.toLowerCase().includes(searchTerm) ||
      beat.genre.toLowerCase().includes(searchTerm)
    )
  }

  // Genre filter
  const selectedGenre = document.getElementById("genreFilter").value
  if (selectedGenre) {
    filtered = filtered.filter(beat => beat.genre === selectedGenre)
  }

  // Price filter
  const selectedPrice = document.getElementById("priceFilter").value
  if (selectedPrice) {
    filtered = filtered.filter(beat => {
      const price = beat.price
      switch (selectedPrice) {
        case "0-10": return price < 10
        case "10-20": return price >= 10 && price <= 20
        case "20-30": return price >= 20 && price <= 30
        case "30-40": return price >= 30 && price <= 40
        case "40+": return price > 40
        default: return true
      }
    })
  }

  // Sort
  const sortBy = document.getElementById("sortFilter").value
  switch (sortBy) {
    case "price-low":
      filtered.sort((a, b) => a.price - b.price)
      break
    case "price-high":
      filtered.sort((a, b) => b.price - a.price)
      break
    case "popular":
      filtered.sort((a, b) => b.popularity - a.popularity)
      break
    case "newest":
    default:
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      break
  }

  // Render filtered beats
  const parent = document.querySelector(".beats-grid")
  if (parent) {
    parent.innerHTML = ""
    filtered.forEach(beat => {
      const card = createBeatCard(beat)
      parent.appendChild(card)
    })
    console.log(`[Catalog] Filtered to ${filtered.length} beats`)
  }
}

// Make filterBeats global so it can be called from HTML
window.filterBeats = filterBeats
