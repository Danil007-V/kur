// Authentication System - Universal Version
;(() => {
  const AuthSystem = {
    currentUser: null,

    init() {
      console.log("[Auth] Initializing...")

      // Check existing token
      const token = localStorage.getItem("authToken")
      if (token) {
        try {
          const payload = JSON.parse(atob(token))
          if (payload.exp > Date.now() / 1000) {
            // Fetch user by ID from localStorage (set by api.js)
            const users = JSON.parse(localStorage.getItem('users') || '[]')
            this.currentUser = users.find(u => u.id == payload.userId)
            if (this.currentUser) {
              this.updateUI()
            } else {
              this.logout()
            }
          } else {
            this.logout()
          }
        } catch (e) {
          this.logout()
        }
      }

      this.setupFormHandlers()
      this.updateUI()
    },

    setupFormHandlers() {
      const loginForm = document.getElementById("loginForm")
      if (loginForm) {
        loginForm.addEventListener("submit", this.handleLogin.bind(this))
      }

      const registerForm = document.getElementById("registerForm")
      if (registerForm) {
        registerForm.addEventListener("submit", this.handleRegister.bind(this))
      }
    },

    showToast(type, message) {
      console.log(`[Auth ${type}] ${message}`) // Use console for now
    },

    async handleLogin(e) {
      e.preventDefault()

      const email = document.getElementById("loginEmail")?.value.trim()
      const password = document.getElementById("loginPassword")?.value

      if (!email || !password) {
        this.showToast("error", "Заполните все поля")
        return
      }

      try {
        const response = await fetch("http://localhost:3000/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        })

        const data = await response.json()

        if (!data.success) {
          this.showToast("error", data.message || "Ошибка входа")
          return
        }

        localStorage.setItem("authToken", data.token)
        this.currentUser = data.user
        this.updateUI()
        this.showToast("success", `Добро пожаловать, ${this.currentUser.name}!`)

        // Close modal and redirect for admin
        this.closeModal("loginModal")
        if (this.currentUser.role === "admin") {
          setTimeout(() => location.href = "admin.html", 1000)
        }
      } catch (error) {
        this.showToast("error", "Ошибка сети. Проверьте подключение к серверу.")
      }
    },

    ///
    async handleRegister(e) {
      e.preventDefault()

      const name = document.getElementById("registerName")?.value.trim()
      const email = document.getElementById("registerEmail")?.value.trim()
      const password = document.getElementById("registerPassword")?.value

      if (!name || !email || !password) {
        this.showToast("error", "Заполните все поля")
        return
      }

      if (password.length < 6) {
        this.showToast("error", "Пароль минимум 6 символов")
        return
      }

      try {
        const response = await fetch("http://localhost:3000/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        })

        const data = await response.json()

        if (!data.success) {
          this.showToast("error", data.message || "Ошибка регистрации")
          return
        }

        localStorage.setItem("authToken", data.token)
        this.currentUser = data.user
        this.updateUI()
        this.showToast("success", "Регистрация успешна!")

        this.closeModal("registerModal")
      } catch (error) {
        this.showToast("error", "Ошибка сети. Проверьте подключение к серверу.")
      }
    },


    ///

    logout() {
      localStorage.removeItem("authToken")
      this.currentUser = null
      this.updateUI()
      this.showToast("info", "Вы вышли из системы")
    },

    updateUI() {
      const authButtons = document.getElementById("authButtons")
      const userMenu = document.getElementById("userMenu")
      const userName = document.getElementById("userName")
      const profileLink = document.getElementById("profileLink")
      const adminLink = document.getElementById("adminLink")

      if (this.currentUser) {
        if (authButtons) authButtons.style.display = "none"
        if (userMenu) {
          userMenu.style.display = "flex"
          if (userName) userName.textContent = this.currentUser.name
          if (profileLink) profileLink.style.display = this.currentUser.role === "admin" ? "none" : "flex"
          if (adminLink) adminLink.style.display = this.currentUser.role === "admin" ? "flex" : "none"
        }
      } else {
        if (authButtons) authButtons.style.display = "flex"
        if (userMenu) userMenu.style.display = "none"
      }

      // Update cart checkout button visibility
      if (window.cart && typeof window.cart.updateCheckoutButton === "function") {
        window.cart.updateCheckoutButton()
      }
    },

    isLoggedIn() {
      return !!this.currentUser
    },

    isAdmin() {
      return this.currentUser && this.currentUser.role === "admin"
    },

    closeModal(modalId) {
      const modal = document.getElementById(modalId)
      if (modal) modal.style.display = "none"
    }
  }

  // Initialize on DOM load
  document.addEventListener("DOMContentLoaded", () => AuthSystem.init())

  window.auth = AuthSystem
})()

// Global modal functions
window.showLoginModal = () => {
  const modal = document.getElementById('loginModal')
  if (modal) modal.style.display = 'flex'
}

window.showRegisterModal = () => {
  const modal = document.getElementById('registerModal')
  if (modal) modal.style.display = 'flex'
}

window.closeModal = (modalId) => {
  const modal = document.getElementById(modalId)
  if (modal) modal.style.display = 'none'
}

window.logout = () => {
  if (window.auth) window.auth.logout()
}
