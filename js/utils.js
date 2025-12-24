// Toast Notification System
class ToastManager {
    constructor() {
      this.container = this.createContainer()
    }
  
    createContainer() {
      let container = document.getElementById("toast-container")
      if (!container) {
        container = document.createElement("div")
        container.id = "toast-container"
        container.style.cssText = "position: fixed; top: 20px; right: 20px; z-index: 3000;"
        document.body.appendChild(container)
      }
      return container
    }
  
    show(message, type = "info", duration = 3000) {
      const toast = document.createElement("div")
      toast.className = `toast ${type}`
  
      const icons = {
        success: "✓",
        error: "✕",
        warning: "⚠",
        info: "ℹ",
      }
  
      const titles = {
        success: "Успешно",
        error: "Ошибка",
        warning: "Внимание",
        info: "Информация",
      }
  
      toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-content">
          <div class="toast-title">${titles[type]}</div>
          <p class="toast-message">${message}</p>
        </div>
      `
  
      this.container.appendChild(toast)
  
      // Auto remove
      setTimeout(() => {
        toast.classList.add("hiding")
        setTimeout(() => {
          toast.remove()
        }, 300)
      }, duration)
  
      return toast
    }
  
    success(message, duration) {
      return this.show(message, "success", duration)
    }
  
    error(message, duration) {
      return this.show(message, "error", duration)
    }
  
    warning(message, duration) {
      return this.show(message, "warning", duration)
    }
  
    info(message, duration) {
      return this.show(message, "info", duration)
    }
  }
  
  // Modal Management
  class ModalManager {
    constructor() {
      this.activeModal = null
      this.setupEventListeners()
    }
  
    setupEventListeners() {
      // Close modal on escape key
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.activeModal) {
          this.close(this.activeModal)
        }
      })
  
      // Close modal on backdrop click
      document.addEventListener("click", (e) => {
        if (e.target.classList.contains("modal") && e.target.classList.contains("active")) {
          this.close(e.target.id)
        }
      })
    }
  
    open(modalId) {
      const modal = document.getElementById(modalId)
      if (modal) {
        modal.classList.add("active")
        this.activeModal = modalId
        document.body.style.overflow = "hidden"
      }
    }
  
    close(modalId) {
      const modal = document.getElementById(modalId)
      if (modal) {
        modal.classList.remove("active")
        this.activeModal = null
        document.body.style.overflow = ""
      }
    }
  
    toggle(modalId) {
      const modal = document.getElementById(modalId)
      if (modal && modal.classList.contains("active")) {
        this.close(modalId)
      } else {
        this.open(modalId)
      }
    }
  }
  
  // File Upload Helper
  class FileUploadHelper {
    constructor(inputElement, options = {}) {
      this.input = inputElement
      this.options = {
        maxSize: options.maxSize || 10 * 1024 * 1024, // 10MB default
        allowedTypes: options.allowedTypes || [],
        onSelect: options.onSelect || (() => {}),
        onError: options.onError || (() => {}),
      }
      this.setupDragAndDrop()
    }
  
    setupDragAndDrop() {
      const dropZone = this.input.closest(".upload-form") || this.input.parentElement
  
      if (dropZone) {
        ;["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
          dropZone.addEventListener(eventName, (e) => {
            e.preventDefault()
            e.stopPropagation()
          })
        })
  
        dropZone.addEventListener("dragenter", () => {
          dropZone.classList.add("dragover")
        })
  
        dropZone.addEventListener("dragleave", () => {
          dropZone.classList.remove("dragover")
        })
  
        dropZone.addEventListener("drop", (e) => {
          dropZone.classList.remove("dragover")
          const files = e.dataTransfer.files
          this.handleFiles(files)
        })
      }
  
      this.input.addEventListener("change", (e) => {
        this.handleFiles(e.target.files)
      })
    }
  
    handleFiles(files) {
      if (files.length === 0) return
  
      const file = files[0]
  
      // Validate file size
      if (file.size > this.options.maxSize) {
        this.options.onError(`Файл слишком большой. Максимальный размер: ${this.formatFileSize(this.options.maxSize)}`)
        return
      }
  
      // Validate file type
      if (this.options.allowedTypes.length > 0) {
        const fileType = file.type
        const isAllowed = this.options.allowedTypes.some((type) => {
          if (type.endsWith("/*")) {
            return fileType.startsWith(type.replace("/*", ""))
          }
          return fileType === type
        })
  
        if (!isAllowed) {
          this.options.onError(`Недопустимый тип файла. Разрешены: ${this.options.allowedTypes.join(", ")}`)
          return
        }
      }
  
      this.options.onSelect(file)
    }
  
    formatFileSize(bytes) {
      if (bytes === 0) return "0 Bytes"
      const k = 1024
      const sizes = ["Bytes", "KB", "MB", "GB"]
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
    }
  }
  
  // Form Validation Helper
  class FormValidator {
    static validateEmail(email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return re.test(email)
    }
  
    static validatePassword(password) {
      return password.length >= 6
    }
  
    static validateRequired(value) {
      return value && value.trim().length > 0
    }
  
    static validateForm(formData, rules) {
      const errors = {}
  
      for (const [field, rule] of Object.entries(rules)) {
        const value = formData.get(field)
  
        if (rule.required && !this.validateRequired(value)) {
          errors[field] = rule.message || "Это поле обязательно"
          continue
        }
  
        if (rule.type === "email" && value && !this.validateEmail(value)) {
          errors[field] = "Введите корректный email"
          continue
        }
  
        if (rule.type === "password" && value && !this.validatePassword(value)) {
          errors[field] = "Пароль должен содержать минимум 6 символов"
          continue
        }
  
        if (rule.min && value && value.length < rule.min) {
          errors[field] = `Минимальная длина: ${rule.min} символов`
          continue
        }
  
        if (rule.max && value && value.length > rule.max) {
          errors[field] = `Максимальная длина: ${rule.max} символов`
          continue
        }
  
        if (rule.match && value !== formData.get(rule.match)) {
          errors[field] = rule.matchMessage || "Значения не совпадают"
          continue
        }
      }
  
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
      }
    }
  
    static showErrors(form, errors) {
      // Remove existing error messages
      form.querySelectorAll(".error-message").forEach((el) => el.remove())
      form.querySelectorAll(".error").forEach((el) => el.classList.remove("error"))
  
      // Show new errors
      for (const [field, message] of Object.entries(errors)) {
        const input = form.querySelector(`[name="${field}"]`)
        if (input) {
          input.classList.add("error")
          const errorEl = document.createElement("div")
          errorEl.className = "error-message"
          errorEl.textContent = message
          errorEl.style.cssText = "color: var(--error); font-size: 0.875rem; margin-top: 0.25rem;"
          input.parentElement.appendChild(errorEl)
        }
      }
    }
  }
  
  // Initialize global utilities
  window.toast = new ToastManager()
  window.modal = new ModalManager()
  
  // Global modal functions for HTML onclick handlers
  function showLoginModal() {
    window.modal.open("loginModal")
  }
  
  function showRegisterModal() {
    window.modal.open("registerModal")
  }
  
  function closeModal(modalId) {
    window.modal.close(modalId)
  }
  
  function showProfile() {
    window.location.href = "profile.html"
  }
  
  function logout() {
    if (window.auth) {
      window.auth.logout()
    }
  }
  