class ProfileManager {
  constructor() {
    this.currentUser = null
    this.init()
  }

  async init() {
    // Проверяем авторизацию
    if (!window.auth.isLoggedIn()) {
      window.location.href = "index.html"
      return
    }

    this.currentUser = window.auth.currentUser
    this.loadProfile()
    this.setupEventListeners()
    await this.loadPurchases()
  }

  loadProfile() {
    if (!this.currentUser) return

    console.log("!!!!!!!!!!!!!!!!!!!!!!!")
    console.log(this.currentUser)
    // Обновляем информацию профиля
    document.getElementById("profileNameHeader").textContent = this.currentUser.name
    document.getElementById("profileEmailHeader").textContent = this.currentUser.email
    document.getElementById("userName").textContent = this.currentUser.name

    // Инициалы для аватара
    const initials = this.currentUser.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
    document.getElementById("userInitials").textContent = initials

    // Заполняем форму настроек
    document.getElementById("settingsName").value = this.currentUser.name
    document.getElementById("settingsEmail").value = this.currentUser.email

    // Загружаем статистику
    this.loadStats()
  }

  loadStats() {
    const orders = window.database
      .getOrders()
      .filter((order) => order.userId === this.currentUser.id && order.status === "completed")

    const totalPurchases = orders.length
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0)

    // Определяем любимый жанр
    const genreCount = {}
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const beat = window.database.getBeats().find((b) => b.id === item.beatId)
        if (beat) {
          genreCount[beat.genre] = (genreCount[beat.genre] || 0) + 1
        }
      })
    })

    const favoriteGenre = Object.keys(genreCount).reduce((a, b) => (genreCount[a] > genreCount[b] ? a : b), "Hip-Hop")

    document.getElementById("totalPurchases").textContent = totalPurchases
    document.getElementById("totalSpent").textContent = `$${totalSpent}`
    document.getElementById("favoriteGenre").textContent = favoriteGenre
  }

  loadPurchases() {
    const orders = window.database
      .getOrders()
      .filter((order) => order.userId === this.currentUser.id && order.status === "completed")

    // Последние покупки для обзора
    const recentOrders = orders.slice(-3)
    this.renderPurchases(recentOrders, "recentPurchasesList", true)

    // Все покупки
    this.renderPurchases(orders, "purchasesList", false)
  }

  renderPurchases(orders, containerId, isRecent = false) {
    const container = document.getElementById(containerId)

    if (orders.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <h3>Пока нет покупок</h3>
                    <p>Перейдите в каталог и выберите понравившиеся биты</p>
                    <a href="catalog.html" class="btn-primary">Перейти в каталог</a>
                </div>
            `
      return
    }

    const beats = window.database.getBeats()

    container.innerHTML = orders
      .map((order) => {
        const orderDate = new Date(order.createdAt).toLocaleDateString("ru-RU")

        return order.items
          .map((item) => {
            const beat = beats.find((b) => b.id === item.beatId)
            if (!beat) return ""

            return `
                    <div class="purchase-item">
                        <img src="${beat.cover}" alt="${beat.title}" class="purchase-cover">
                        <div class="purchase-info">
                            <h4>${beat.title}</h4>
                            <p>${beat.artist} • ${beat.genre}</p>
                            <div class="purchase-date">${orderDate}</div>
                        </div>
                        <div class="purchase-price">$${item.price}</div>
                    </div>
                `
          })
          .join("")
      })
      .join("")
  }

  setupEventListeners() {
    // Переключение табов
    document.querySelectorAll(".profile-nav-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault()
        const tabName = item.dataset.tab
        this.switchTab(tabName)
      })
    })

    // Форма настроек
    document.getElementById("settingsForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.updateProfile()
    })

    // Фильтр покупок
    document.getElementById("purchaseFilter").addEventListener("change", (e) => {
      this.filterPurchases(e.target.value)
    })
  }

  switchTab(tabName) {
    // Убираем активные классы
    document.querySelectorAll(".profile-nav-item").forEach((item) => {
      item.classList.remove("active")
    })
    document.querySelectorAll(".profile-tab").forEach((tab) => {
      tab.classList.remove("active")
    })

    // Добавляем активные классы
    document.querySelector(`[data-tab="${tabName}"]`).classList.add("active")
    document.getElementById(tabName).classList.add("active")
  }

  updateProfile() {
    const formData = new FormData(document.getElementById("settingsForm"))
    const name = formData.get("name")
    const email = formData.get("email")
    const currentPassword = formData.get("currentPassword")
    const newPassword = formData.get("newPassword")
    const confirmPassword = formData.get("confirmPassword")

    // Валидация
    if (!name || !email) {
      alert("Заполните все обязательные поля")
      return
    }

    if (newPassword && newPassword !== confirmPassword) {
      alert("Пароли не совпадают")
      return
    }

    if (newPassword && !currentPassword) {
      alert("Введите текущий пароль для смены пароля")
      return
    }

    // Проверяем текущий пароль если меняем пароль
    if (newPassword && !window.authManager.verifyPassword(this.currentUser.email, currentPassword)) {
      alert("Неверный текущий пароль")
      return
    }

    // Обновляем пользователя
    const updatedUser = {
      ...this.currentUser,
      name,
      email,
    }

    if (newPassword) {
      updatedUser.password = window.authManager.hashPassword(newPassword)
    }

    // Сохраняем в базу данных
    window.database.updateUser(updatedUser)

    // Обновляем текущего пользователя
    this.currentUser = updatedUser
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))

    // Обновляем интерфейс
    this.loadProfile()

    // Очищаем поля паролей
    document.getElementById("currentPassword").value = ""
    document.getElementById("newPassword").value = ""
    document.getElementById("confirmPassword").value = ""

    alert("Профиль успешно обновлен")
  }

  filterPurchases(filter) {
    const orders = window.database
      .getOrders()
      .filter((order) => order.userId === this.currentUser.id && order.status === "completed")

    let filteredOrders = orders
    const now = new Date()

    switch (filter) {
      case "this-month":
        filteredOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt)
          return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear()
        })
        break
      case "last-month":
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1)
        filteredOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt)
          return orderDate.getMonth() === lastMonth.getMonth() && orderDate.getFullYear() === lastMonth.getFullYear()
        })
        break
      case "this-year":
        filteredOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt)
          return orderDate.getFullYear() === now.getFullYear()
        })
        break
    }

    this.renderPurchases(filteredOrders, "purchasesList", false)
  }
}

// Инициализация при загрузке страницы
document.addEventListener("DOMContentLoaded", () => {
  window.profileManager = new ProfileManager()
})
