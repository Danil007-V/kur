// Admin Panel JavaScript
class AdminPanel {
  constructor() {
    this.currentSection = "dashboard"
    this.init()
  }

  init() {
    console.log("[v0] Initializing admin panel")

    // Check admin access
    if (!window.auth || !window.auth.isAdmin()) {
      this.redirectToHome()
      return
    }

    // Update admin user name
    this.updateAdminInfo()

    // Load initial data
    this.loadDashboardData()
    this.setupEventListeners()

    console.log("[v0] Admin panel initialized")
  }

  redirectToHome() {
    alert("Доступ запрещен. Необходимы права администратора.")
    window.location.href = "index.html"
  }

  updateAdminInfo() {
    const adminUserName = document.getElementById("adminUserName")
    if (adminUserName && window.auth && window.auth.currentUser) {
      adminUserName.textContent = window.auth.currentUser.name
    }
  }

  setupEventListeners() {
    // Add beat form
    const addBeatForm = document.getElementById("addBeatForm")
    if (addBeatForm) {
      addBeatForm.addEventListener("submit", (e) => {
        e.preventDefault()
        this.handleAddBeat()
      })
    }

    // Edit beat form
    const editBeatForm = document.getElementById("editBeatForm")
    if (editBeatForm) {
      editBeatForm.addEventListener("submit", (e) => {
        e.preventDefault()
        this.handleEditBeat()
      })
    }
  }

  loadDashboardData() {
    console.log("[v0] Loading dashboard data")

    if (!window.db) {
      console.error("[v0] Database not available")
      return
    }

    const beats = window.db.getBeats()
    const users = window.db.getUsers()
    const orders = window.db.getOrders()

    // Update stats
    document.getElementById("totalBeats").textContent = beats.length
    document.getElementById("totalUsers").textContent = users.length
    document.getElementById("totalOrders").textContent = orders.length

    // Calculate revenue
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
    document.getElementById("totalRevenue").textContent = `${totalRevenue.toLocaleString()} $`

    // Load recent orders
    this.loadRecentOrders(orders.slice(-5).reverse())
  }

  loadRecentOrders(orders) {
    const tableBody = document.getElementById("recentOrdersTable")
    if (!tableBody) return

    if (orders.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="admin-empty">Нет заказов</td></tr>'
      return
    }

    tableBody.innerHTML = orders
      .map((order) => {
        const user = window.db ? window.db.getUserById(order.userId) : null
        const userName = user ? user.name : "Неизвестный пользователь"
        const date = new Date(order.createdAt).toLocaleDateString("ru-RU")

        return `
        <tr>
          <td>#${order.id}</td>
          <td>${userName}</td>
          <td>${order.total.toLocaleString()} $</td>
          <td>${date}</td>
          <td><span class="status-badge ${order.status}">${this.getStatusText(order.status)}</span></td>
        </tr>
      `
      })
      .join("")
  }

  loadBeatsTable() {
    console.log("[v0] Loading beats table")

    const tableBody = document.getElementById("beatsTable")
    if (!tableBody) return

    const beats = window.db ? window.db.getBeats() : []

    if (beats.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="7" class="admin-empty">Нет битов</td></tr>'
      return
    }

    tableBody.innerHTML = beats
      .map(
        (beat) => `
        <tr>
          <td>#${beat.id}</td>
          <td>${beat.title}</td>
          <td>${beat.artist}</td>
          <td>${beat.genre}</td>
          <td>${beat.price.toLocaleString()} $</td>
          <td>${beat.plays || 0}</td>
          <td>
            <div class="admin-actions">
              <button class="btn btn-outline btn-sm" onclick="admin.editBeat(${beat.id})">Изменить</button>
              <button class="btn btn-outline btn-sm" onclick="admin.deleteBeat(${beat.id})">Удалить</button>
            </div>
          </td>
        </tr>
      `,
      )
      .join("")
  }

  loadUsersTable() {
    console.log("[v0] Loading users table")

    const tableBody = document.getElementById("usersTable")
    if (!tableBody) return

    const users = window.db ? window.db.getUsers() : []

    if (users.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="6" class="admin-empty">Нет пользователей</td></tr>'
      return
    }

    tableBody.innerHTML = users
      .map((user) => {
        const date = new Date(user.createdAt).toLocaleDateString("ru-RU")
        return `
        <tr>
          <td>#${user.id}</td>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td><span class="status-badge ${user.role}">${user.role === "admin" ? "Администратор" : "Пользователь"}</span></td>
          <td>${date}</td>
          <td>
            <div class="admin-actions">
              <button class="btn btn-outline btn-sm" onclick="admin.toggleUserRole(${user.id})">
                ${user.role === "admin" ? "Снять права" : "Дать права"}
              </button>
            </div>
          </td>
        </tr>
      `
      })
      .join("")
  }

  loadOrdersTable() {
    console.log("[v0] Loading orders table")

    const tableBody = document.getElementById("ordersTable")
    if (!tableBody) return

    const orders = window.db ? window.db.getOrders() : []

    if (orders.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="7" class="admin-empty">Нет заказов</td></tr>'
      return
    }

    tableBody.innerHTML = orders
      .map((order) => {
        const user = window.db ? window.db.getUserById(order.userId) : null
        const userName = user ? user.name : "Неизвестный пользователь"
        const date = new Date(order.createdAt).toLocaleDateString("ru-RU")
        const itemsCount = order.items ? order.items.length : 0

        return `
        <tr>
          <td>#${order.id}</td>
          <td>${userName}</td>
          <td>${itemsCount} товаров</td>
          <td>${order.total.toLocaleString()} $</td>
          <td>${date}</td>
          <td><span class="status-badge ${order.status}">${this.getStatusText(order.status)}</span></td>
          <td>
            <div class="admin-actions">
              <button class="btn btn-outline btn-sm" onclick="admin.viewOrder(${order.id})">Просмотр</button>
            </div>
          </td>
        </tr>
      `
      })
      .join("")
  }

  handleAddBeat() {
    console.log("[v0] Adding new beat")

    const formData = {
      title: document.getElementById("beatTitle").value,
      artist: document.getElementById("beatArtist").value,
      genre: document.getElementById("beatGenre").value,
      price: Number.parseInt(document.getElementById("beatPrice").value),
      bpm: Number.parseInt(document.getElementById("beatBpm").value),
      key: document.getElementById("beatKey").value,
      tags: document
        .getElementById("beatTags")
        .value.split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      cover: document.getElementById("beatCover").value || "./public/beat-preview.jpg",
      audioUrl: document.getElementById("beatAudio").value || "/audio-file.png",
      duration: 180, // Default duration
    }

    if (window.db) {
      const newBeat = window.db.createBeat(formData)
      if (newBeat) {
        this.showMessage("Бит успешно добавлен!", "success")
        this.closeModal("addBeatModal")
        this.loadBeatsTable()
        this.loadDashboardData()

        // Reset form
        document.getElementById("addBeatForm").reset()
      } else {
        this.showMessage("Ошибка при добавлении бита", "error")
      }
    }
  }

  editBeat(beatId) {
    console.log("[v0] Editing beat:", beatId)

    const beat = window.db ? window.db.getBeatById(beatId) : null
    if (!beat) {
      this.showMessage("Бит не найден", "error")
      return
    }

    // Fill edit form
    document.getElementById("editBeatId").value = beat.id
    document.getElementById("editBeatTitle").value = beat.title
    document.getElementById("editBeatArtist").value = beat.artist
    document.getElementById("editBeatGenre").value = beat.genre
    document.getElementById("editBeatPrice").value = beat.price
    document.getElementById("editBeatBpm").value = beat.bpm
    document.getElementById("editBeatKey").value = beat.key
    document.getElementById("editBeatTags").value = beat.tags ? beat.tags.join(", ") : ""
    document.getElementById("editBeatCover").value = beat.cover
    document.getElementById("editBeatAudio").value = beat.audioUrl

    // Show modal
    this.showModal("editBeatModal")
  }

  handleEditBeat() {
    console.log("[v0] Updating beat")

    const beatId = Number.parseInt(document.getElementById("editBeatId").value)
    const formData = {
      title: document.getElementById("editBeatTitle").value,
      artist: document.getElementById("editBeatArtist").value,
      genre: document.getElementById("editBeatGenre").value,
      price: Number.parseInt(document.getElementById("editBeatPrice").value),
      bpm: Number.parseInt(document.getElementById("editBeatBpm").value),
      key: document.getElementById("editBeatKey").value,
      tags: document
        .getElementById("editBeatTags")
        .value.split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      cover: document.getElementById("editBeatCover").value,
      audioUrl: document.getElementById("editBeatAudio").value,
    }

    if (window.db) {
      const updatedBeat = window.db.updateBeat(beatId, formData)
      if (updatedBeat) {
        this.showMessage("Бит успешно обновлен!", "success")
        this.closeModal("editBeatModal")
        this.loadBeatsTable()
        this.loadDashboardData()
      } else {
        this.showMessage("Ошибка при обновлении бита", "error")
      }
    }
  }

  deleteBeat(beatId) {
    if (confirm("Вы уверены, что хотите удалить этот бит?")) {
      console.log("[v0] Deleting beat:", beatId)

      if (window.db) {
        const success = window.db.deleteBeat(beatId)
        if (success) {
          this.showMessage("Бит успешно удален!", "success")
          this.loadBeatsTable()
          this.loadDashboardData()
        } else {
          this.showMessage("Ошибка при удалении бита", "error")
        }
      }
    }
  }

  toggleUserRole(userId) {
    console.log("[v0] Toggling user role:", userId)

    const user = window.db ? window.db.getUserById(userId) : null
    if (!user) {
      this.showMessage("Пользователь не найден", "error")
      return
    }

    const newRole = user.role === "admin" ? "user" : "admin"
    const action = newRole === "admin" ? "выдать права администратора" : "снять права администратора"

    if (confirm(`Вы уверены, что хотите ${action} пользователю ${user.name}?`)) {
      if (window.db) {
        const updatedUser = window.db.updateUser(userId, { role: newRole })
        if (updatedUser) {
          this.showMessage(`Права пользователя успешно изменены!`, "success")
          this.loadUsersTable()
        } else {
          this.showMessage("Ошибка при изменении прав пользователя", "error")
        }
      }
    }
  }

  viewOrder(orderId) {
    console.log("[v0] Viewing order:", orderId)

    const order = window.db ? window.db.getOrders().find((o) => o.id === orderId) : null
    if (!order) {
      this.showMessage("Заказ не найден", "error")
      return
    }

    const user = window.db ? window.db.getUserById(order.userId) : null
    const userName = user ? user.name : "Неизвестный пользователь"

    let orderDetails = `Заказ #${order.id}\n`
    orderDetails += `Пользователь: ${userName}\n`
    orderDetails += `Email: ${user ? user.email : "Неизвестно"}\n`
    orderDetails += `Дата: ${new Date(order.createdAt).toLocaleString("ru-RU")}\n`
    orderDetails += `Статус: ${this.getStatusText(order.status)}\n`
    orderDetails += `Сумма: ${order.total.toLocaleString()} $\n\n`
    orderDetails += `Товары:\n`

    if (order.items && order.items.length > 0) {
      order.items.forEach((item, index) => {
        const beat = window.db ? window.db.getBeatById(item.beatId) : null
        const beatTitle = beat ? beat.title : "Неизвестный бит"
        orderDetails += `${index + 1}. ${beatTitle} - ${item.price.toLocaleString()} $\n`
      })
    }

    alert(orderDetails)
  }

  showModal(modalId) {
    const modal = document.getElementById(modalId)
    if (modal) {
      modal.style.display = "flex"
      document.body.style.overflow = "hidden"
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId)
    if (modal) {
      modal.style.display = "none"
      document.body.style.overflow = "auto"
    }
  }

  showMessage(message, type = "info") {
    // Create notification element
    const notification = document.createElement("div")
    notification.className = `admin-notification ${type}`
    notification.textContent = message
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 24px;
      background: ${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6"};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `

    document.body.appendChild(notification)

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease-out"
      setTimeout(() => {
        document.body.removeChild(notification)
      }, 300)
    }, 3000)
  }

  getStatusText(status) {
    const statusMap = {
      pending: "В обработке",
      processing: "Обрабатывается",
      completed: "Завершен",
      cancelled: "Отменен",
    }
    return statusMap[status] || status
  }

  switchSection(sectionName) {
    console.log("[v0] Switching to section:", sectionName)

    this.currentSection = sectionName

    // Hide all sections
    const sections = document.querySelectorAll(".admin-section")
    sections.forEach((section) => {
      section.style.display = "none"
    })

    // Show selected section
    const selectedSection = document.getElementById(`${sectionName}`)
    if (selectedSection) {
      selectedSection.style.display = "block"
    }

    // Update active menu item
    const menuItems = document.querySelectorAll(".admin-nav-link")
    menuItems.forEach((item) => {
      item.classList.remove("active")
    })

    const activeMenuItem = document.querySelector(`[data-section="${sectionName}"]`)
    if (activeMenuItem) {
      activeMenuItem.classList.add("active")
    }

    // Load section data
    switch (sectionName) {
      case "dashboard":
        this.loadDashboardData()
        break
      case "beats":
        this.loadBeatsTable()
        break
      case "users":
        this.loadUsersTable()
        break
      case "orders":
        this.loadOrdersTable()
        break
    }
  }

  logout() {
    if (confirm("Вы уверены, что хотите выйти?")) {
      if (window.auth) {
        window.auth.logout()
      }
      window.location.href = "index.html"
    }
  }
}

const style = document.createElement("style")
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`
document.head.appendChild(style)

let admin
document.addEventListener("DOMContentLoaded", () => {
  admin = new AdminPanel()

  // Setup menu navigation
  const menuItems = document.querySelectorAll(".admin-nav-link")
  menuItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault()
      const section = item.getAttribute("data-section")
      if (section) {
        admin.switchSection(section)
      }
    })
  })

  // Setup modal close buttons
  const closeButtons = document.querySelectorAll(".modal-close")
  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const modal = button.closest(".admin-modal")
      if (modal) {
        admin.closeModal(modal.id)
      }
    })
  })

  // Setup modal backdrop clicks
  const modals = document.querySelectorAll(".admin-modal")
  modals.forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        admin.closeModal(modal.id)
      }
    })
  })

  // Setup add beat button
  const addBeatBtn = document.getElementById("addBeatBtn")
  if (addBeatBtn) {
    addBeatBtn.addEventListener("click", () => {
      admin.showModal("addBeatModal")
    })
  }

  // Setup logout button
  const logoutBtn = document.getElementById("adminLogout")
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault()
      admin.logout()
    })
  }
})

window.admin = admin

// Global functions for HTML onclick
window.showSection = function(sectionName) {
  admin.switchSection(sectionName)
}

window.showAddBeatModal = function() {
  admin.showModal('addBeatModal')
}

window.closeModal = function(modalId) {
  admin.closeModal(modalId)
}

window.logout = function() {
  admin.logout()
}
