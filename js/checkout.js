// Checkout Page Logic
document.addEventListener("DOMContentLoaded", () => {
  console.log("[Checkout] Initializing checkout page")

  // Load checkout items
  loadCheckoutItems()

  // Fill form with user data if logged in
  fillUserData()

  // Setup form handlers
  setupCheckoutForm()

  // Setup phone validation
  setupPhoneValidation()

  // Update cart count
  updateCartCount()
})

function loadCheckoutItems() {
  if (!window.cart || window.cart.items.length === 0) {
    // No items, redirect to cart or catalog
    window.location.href = 'catalog.html'
    return
  }

  const itemsContainer = document.getElementById("checkoutItems")
  if (!itemsContainer) return

  const totalEl = document.getElementById("checkoutTotal")
  if (totalEl) {
    totalEl.textContent = window.cart.getTotal().toFixed(2).replace('.', ',') + " $"
  }

  itemsContainer.innerHTML = ''

  window.cart.items.forEach((item) => {
    const itemDiv = document.createElement("div")
    itemDiv.className = "checkout-item"

    itemDiv.innerHTML = `
      <div class="checkout-item-info">
        <img src="./public/beat-preview.jpg" alt="${item.title}" class="checkout-item-cover">
        <div class="checkout-item-details">
          <h4 class="checkout-item-title">${item.title}</h4>
          <p class="checkout-item-artist">${item.artist || 'hatred'}</p>
          <div class="checkout-item-meta">
            <span>${item.genre}</span> • <span>${item.bpm} BPM</span>
          </div>
        </div>
      </div>
      <div class="checkout-item-price">${item.price.toFixed(2).replace('.', ',')} $</div>
    `

    itemsContainer.appendChild(itemDiv)
  })
}

function fillUserData() {
  if (window.auth && window.auth.currentUser) {
    const user = window.auth.currentUser
    const nameField = document.getElementById("customerName")
    const emailField = document.getElementById("customerEmail")

    if (nameField) nameField.value = user.name || ""
    if (emailField) emailField.value = user.email || ""
  }
}

function setupCheckoutForm() {
  const form = document.getElementById("checkoutForm")
  if (!form) return

  form.addEventListener("submit", handleCheckoutSubmit)
}

async function handleCheckoutSubmit(e) {
  e.preventDefault()

  const submitBtn = document.getElementById("submitOrder")
  if (submitBtn) {
    submitBtn.disabled = true
    submitBtn.textContent = "Обработка..."
  }

  try {
    // Get form data
    const customerName = document.getElementById("customerName")?.value
    const customerEmail = document.getElementById("customerEmail")?.value
    const customerPhone = document.getElementById("customerPhone")?.value || ""
    const deliveryMethod = document.getElementById("deliveryMethod")?.value

    if (!customerName || !customerEmail) {
      throw new Error("Заполните все обязательные поля")
    }

    if (!validatePhone(customerPhone)) {
      throw new Error("Некорректный номер телефона")
    }

    // Create order data
    const orderData = {
      userId: window.auth?.currentUser?.id || null, // Allow null for anonymous
      items: window.cart.items.map((item) => ({
        beatId: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
      })),
      total: window.cart.getTotal(),
      customerName,
      customerEmail,
      customerPhone,
      deliveryMethod,
      paymentMethod: "pending", // For demo
    }

    // Send to server
    const response = await fetch("http://localhost:3000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Ошибка при создании заказа")
    }

    // Create order locally
    const localOrder = window.db ? window.db.createOrder({
      ...orderData,
      status: "completed"
    }) : null

    // Success
    showMessage("Заказ успешно оформлен! Перенаправление к оплате...", "success")

    // Simulate payment process
    setTimeout(() => {
      showPaymentStep(data.order.id)
    }, 2000)

  } catch (error) {
    console.error("[Checkout] Error:", error)
    showMessage("Ошибка оформления заказа: " + error.message, "error")
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false
      submitBtn.textContent = "Оформить заказ"
    }
  }
}

function showPaymentStep(orderId) {
  // For demo, just show success and redirect
  const paymentModal = document.createElement("div")
  paymentModal.className = "checkout-success-modal"
  paymentModal.innerHTML = `
    <div class="checkout-success">
      <div class="success-icon">✅</div>
      <h2>Заказ успешно оформлен!</h2>
      <p>Номер заказа: #${orderId}</p>
      <p>В ближайшее время с вами свяжется менеджер для подтверждения оплаты.</p>
      <button class="btn btn-primary" onclick="window.location.href='profile.html'">
        Перейти в профиль
      </button>
    </div>
  `

  document.body.appendChild(paymentModal)

  // Clear cart after success
  window.cart.clearCart()
}

function showMessage(message, type = "info") {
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

// Helper functions
function goToAdmin() {
  window.location.href = 'admin.html'
}

function showProfile() {
  window.location.href = 'profile.html'
}

function showLoginModal() {
  const modal = document.getElementById('loginModal')
  if (modal) modal.style.display = 'flex'
}

function showRegisterModal() {
  const modal = document.getElementById('registerModal')
  if (modal) modal.style.display = 'flex'
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId)
  if (modal) modal.style.display = 'none'
}

function setupPhoneValidation() {
  const phoneInput = document.getElementById('customerPhone')
  if (!phoneInput) return

  phoneInput.addEventListener('input', () => {
    const phone = phoneInput.value
    if (phone.length > 0 && !validatePhone(phone)) {
      phoneInput.setAttribute('data-invalid', 'true')
    } else {
      phoneInput.removeAttribute('data-invalid')
    }
  })
}

function validatePhone(phone) {
  const phoneRegex = /^(\+7|8)[0-9]{10}$/
  return phoneRegex.test(phone)
}
