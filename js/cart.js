// Shopping Cart System
class ShoppingCart {
  constructor() {
    this.items = []
    this.init()
  }

  init() {
    console.log("[v0] Initializing shopping cart")
    this.loadCart()
    this.updateUI()
  }

  loadCart() {
    const cart = window.db ? window.db.getCart() : []
    this.items = cart
      .map((beatId) => {
        const beat = window.db ? window.db.getBeatById(beatId) : null
        return beat ? { ...beat, quantity: 1 } : null
      })
      .filter(Boolean)
  }

  addItem(beatId) {
    console.log("[v0] Adding item to cart:", beatId)

    const beat = window.db ? window.db.getBeatById(Number.parseInt(beatId)) : null
    if (!beat) {
      console.error("[v0] Beat not found:", beatId)
      return false
    }

    // Check if item already in cart
    const existingItem = this.items.find((item) => item.id === beat.id)
    if (existingItem) {
      this.showMessage("Этот бит уже в корзине", "warning")
      return false
    }

    // Add to cart
    this.items.push({ ...beat, quantity: 1 })
    if (window.db) {
      window.db.addToCart(beat.id)
    }

    this.updateUI()
    this.showMessage("Бит добавлен в корзину", "success")
    return true
  }

  removeItem(beatId) {
    console.log("[v0] Removing item from cart:", beatId)

    this.items = this.items.filter((item) => item.id !== Number.parseInt(beatId))
    if (window.db) {
      window.db.removeFromCart(Number.parseInt(beatId))
    }

    this.updateUI()
    this.showMessage("Бит удален из корзины", "success")
  }

  clearCart() {
    console.log("[v0] Clearing cart")

    this.items = []
    if (window.db) {
      window.db.clearCart()
    }

    this.updateUI()
    this.showMessage("Корзина очищена", "success")
  }

  getTotal() {
    return this.items.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  getItemCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0)
  }

  updateUI() {
    this.updateCartCount()
    this.updateCartContent()
    this.updateCartTotal()
    this.updateCheckoutButton()
  }

  updateCartCount() {
    const cartCountEl = document.getElementById("cartCount")
    if (cartCountEl) {
      const count = this.getItemCount()
      cartCountEl.textContent = count
      cartCountEl.style.display = count > 0 ? "flex" : "none"
    }
  }

  updateCartContent() {
    const cartContent = document.getElementById("cartContent")
    if (!cartContent) return

    if (this.items.length === 0) {
      cartContent.innerHTML = '<p class="empty-cart">Корзина пуста</p>'
      return
    }

    cartContent.innerHTML = this.items
      .map(
        (item) => `
      <div class="cart-item" data-beat-id="${item.id}">
        <img src="./public/beat-preview.jpg" alt="${item.title}" class="cart-item-cover">
        <div class="cart-item-info">
          <h4 class="cart-item-title">${item.title}</h4>
          <p class="cart-item-artist">${item.artist}</p>
          <div class="cart-item-meta">
            <span>${item.genre}</span>
            <span>${item.bpm} BPM</span>
          </div>
        </div>
        <div class="cart-item-actions">
          <div class="cart-item-price">${item.price.toLocaleString()} $</div>
          <button class="btn btn-outline btn-sm" onclick="window.cart.removeItem(${item.id})">
            Удалить
          </button>
          <button class="btn btn-outline btn-sm" onclick="playBeat(${item.id})">
            ▶
          </button>
        </div>
      </div>
    `,
      )
      .join("")
  }

  updateCartTotal() {
    const cartTotalEl = document.getElementById("cartTotal")
    if (cartTotalEl) {
      cartTotalEl.textContent = this.getTotal().toLocaleString()
    }
  }

  updateCheckoutButton() {
    const checkoutBtn = document.querySelector('#cartSidebar .btn-primary')
    if (checkoutBtn) {
      if (!window.auth || !window.auth.isLoggedIn()) {
        checkoutBtn.style.display = 'none'
      } else {
        checkoutBtn.style.display = 'block'
      }
    }
  }

  showMessage(message, type = "info") {
    // Remove existing messages
    const existingMessages = document.querySelectorAll(".message")
    existingMessages.forEach((msg) => msg.remove())

    // Create new message
    const messageEl = document.createElement("div")
    messageEl.className = `message ${type}`
    messageEl.textContent = message

    // Insert at top of page
    const container = document.querySelector(".container")
    if (container) {
      container.insertBefore(messageEl, container.firstChild)
    }

    // Auto remove after 3 seconds
    setTimeout(() => {
      messageEl.remove()
    }, 3000)
  }
}

// Global functions for HTML onclick handlers
function toggleCart() {
  const cartSidebar = document.getElementById("cartSidebar")
  if (cartSidebar) {
    cartSidebar.classList.toggle("open")
  }
}

function addToCart(beatId) {
  if (window.cart) {
    window.cart.addItem(beatId)
  }
}

function checkout() {
  if (!window.cart || window.cart.items.length === 0) {
    window.cart?.showMessage("Корзина пуста", "warning")
    return
  }

  if (!window.auth || !window.auth.isLoggedIn()) {
    window.cart?.showMessage("Необходимо войти в систему для оформления заказа", "error")
    const showLoginModal = () => {
      const modal = document.getElementById('loginModal')
      if (modal) modal.style.display = 'flex'
    }
    showLoginModal()
    return
  }

  // Redirect to checkout page
  window.location.href = "checkout.html"
}

// Initialize cart when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] Initializing shopping cart")
  window.cart = new ShoppingCart()
})

// Close cart when clicking outside
document.addEventListener("click", (e) => {
  const cartSidebar = document.getElementById("cartSidebar")
  const cartIcon = document.querySelector(".cart-icon")

  if (cartSidebar && cartSidebar.classList.contains("open")) {
    if (!cartSidebar.contains(e.target) && !cartIcon.contains(e.target)) {
      cartSidebar.classList.remove("open")
    }
  }
})

// Export for use in other modules
if (typeof module !== "undefined" && module.exports) {
  module.exports = ShoppingCart
}
