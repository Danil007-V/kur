class ContactManager {
  constructor() {
    this.init()
  }

  init() {
    this.setupEventListeners()
  }

  setupEventListeners() {
    const contactForm = document.getElementById("contactForm")
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault()
        this.handleContactForm(e)
      })
    }
  }

  handleContactForm(e) {
    const formData = new FormData(e.target)
    const contactData = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      timestamp: new Date().toISOString(),
    }

    // Валидация
    if (!contactData.name || !contactData.email || !contactData.message) {
      alert("Пожалуйста, заполните все обязательные поля")
      return
    }

    // Сохраняем сообщение в localStorage (в реальном приложении отправили бы на сервер)
    this.saveContactMessage(contactData)

    // Показываем сообщение об успехе
    alert("Спасибо за ваше сообщение! Мы свяжемся с вами в ближайшее время.")

    // Очищаем форму
    e.target.reset()
  }

  saveContactMessage(contactData) {
    const messages = JSON.parse(localStorage.getItem("contactMessages") || "[]")
    messages.push(contactData)
    localStorage.setItem("contactMessages", JSON.stringify(messages))
  }
}

// Инициализация при загрузке страницы
document.addEventListener("DOMContentLoaded", () => {
  window.contactManager = new ContactManager()
})
