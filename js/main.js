// Main application logic
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] Main.js loaded")

  // Initialize featured beats on homepage
  if (document.getElementById("featuredBeats")) {
    loadFeaturedBeats()
  }

  // Update cart count on page load
  updateCartCount()
})

function loadFeaturedBeats() {
  const container = document.getElementById("featuredBeats")
  if (!container) return

  const beats = window.db.getBeats()
  const featuredBeats = beats.slice(0, 6)

  container.innerHTML = ""

  featuredBeats.forEach((beat) => {
    const beatCard = createBeatCard(beat)
    container.appendChild(beatCard)
  })
}


function createBeatCard(beat) {
  const card = document.createElement("div")
  card.className = "beat-card"
  card.dataset.beatId = beat.id

  card.innerHTML = `
        <img src="./public/beat-preview.jpg" alt="${beat.title}" class="beat-cover">
        <div class="beat-info">
            <h3 class="beat-title">${beat.title}</h3>
            <p class="beat-artist">hatred</p>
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

function playRandomBeat() {
  const beats = window.db.getBeats()
  if (beats.length > 0) {
    const randomBeat = beats[Math.floor(Math.random() * beats.length)]
    if (typeof window.playBeat === "function") {
      window.playBeat(randomBeat.id)
    }
  }
}

function updateCartCount() {
  const cart = window.db.getCart()
  const cartCountEl = document.getElementById("cartCount")
  if (cartCountEl) {
    cartCountEl.textContent = cart.length
    cartCountEl.style.display = cart.length > 0 ? "flex" : "none"
  }
}

// Global error handler
window.addEventListener("error", (e) => {
  console.error("[v0] Global error:", e.error)
})

// Global unhandled promise rejection handler
window.addEventListener("unhandledrejection", (e) => {
  console.error("[v0] Unhandled promise rejection:", e.reason)
})
