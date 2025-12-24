const getBeats = async () => {
    const response = await fetch("http://localhost:3000/beats").then(res => res.json())
    console.log(response)
    localStorage.setItem("beats", JSON.stringify(response.data))
    return response;
}

const getUsers = async () => {
    const response = await fetch("http://localhost:3000/users").then(res => res.json())
    console.log(response)
    localStorage.setItem("users", JSON.stringify(response.data))
    return response;
}

const getUserOrders = async (userId) => {
    const response = await fetch(`http://localhost:3000/orders/${userId}`).then(res => res.json())
    console.log('User orders:', response)
    return response.orders || [];
}

getBeats()
getUsers()



// Local Storage Database System - Simple Object Pattern
;(() => {
  // Initialize database object
  const DB = {
    // Initialize default data
    init() {
      console.log("[v0] Initializing database...")

      // Initialize users if not exists
      if (!localStorage.getItem("users")) {
        const defaultUsers = [
          {
            id: 1,
            name: "Администратор",
            email: "admin@beatstore.ru",
            password: "admin123",
            role: "admin",
            createdAt: new Date().toISOString(),
          },
        ]
        localStorage.setItem("users", JSON.stringify(defaultUsers))
      }

     

      // Initialize cart if not exists
      if (!localStorage.getItem("cart")) {
        localStorage.setItem("cart", JSON.stringify([]))
      }

      // Initialize orders if not exists
      if (!localStorage.getItem("orders")) {
        localStorage.setItem("orders", JSON.stringify([]))
      }

      console.log("[v0] Database initialized successfully")
      return true
    },

    // ===== USER METHODS =====
    getUsers() {
      try {
        return JSON.parse(localStorage.getItem("users") || "[]")
      } catch (e) {
        console.error("[v0] Error getting users:", e)
        return []
      }
    },

    getUserById(id) {
      const users = this.getUsers()
      return users.find((user) => user.id === Number.parseInt(id))
    },

    getUserByEmail(email) {
      const users = this.getUsers()
      return users.find((user) => user.email === email)
    },

    createUser(userData) {
      try {
        const users = this.getUsers()
        const newUser = {
          id: Date.now(),
          ...userData,
          role: userData.role || "user",
          createdAt: new Date().toISOString(),
        }
        users.push(newUser)
        localStorage.setItem("users", JSON.stringify(users))
        return newUser
      } catch (e) {
        console.error("[v0] Error creating user:", e)
        return null
      }
    },

    updateUser(userData) {
      try {
        const users = this.getUsers()
        const index = users.findIndex((user) => user.id === userData.id)
        if (index !== -1) {
          users[index] = { ...users[index], ...userData }
          localStorage.setItem("users", JSON.stringify(users))
          return users[index]
        }
        return null
      } catch (e) {
        console.error("[v0] Error updating user:", e)
        return null
      }
    },

    deleteUser(id) {
      try {
        const users = this.getUsers()
        const filteredUsers = users.filter((user) => user.id !== Number.parseInt(id))
        localStorage.setItem("users", JSON.stringify(filteredUsers))
        return true
      } catch (e) {
        console.error("[v0] Error deleting user:", e)
        return false
      }
    },

    // ===== BEAT METHODS =====
    getBeats() {
      try {
        return JSON.parse(localStorage.getItem("beats") || "[]")
      } catch (e) {
        console.error("[v0] Error getting beats:", e)
        return []
      }
    },

    getBeatById(id) {
      const beats = this.getBeats()
      return beats.find((beat) => beat.id === Number.parseInt(id))
    },

    createBeat(beatData) {
      try {
        const beats = this.getBeats()
        const newBeat = {
          id: Date.now(),
          ...beatData,
          createdAt: new Date().toISOString(),
          plays: 0,
          likes: 0,
          likedBy: [],
        }
        beats.push(newBeat)
        localStorage.setItem("beats", JSON.stringify(beats))
        return newBeat
      } catch (e) {
        console.error("[v0] Error creating beat:", e)
        return null
      }
    },

    updateBeat(id, beatData) {
      try {
        const beats = this.getBeats()
        const index = beats.findIndex((beat) => beat.id === Number.parseInt(id))
        if (index !== -1) {
          beats[index] = { ...beats[index], ...beatData }
          localStorage.setItem("beats", JSON.stringify(beats))
          return beats[index]
        }
        return null
      } catch (e) {
        console.error("[v0] Error updating beat:", e)
        return null
      }
    },

    deleteBeat(id) {
      try {
        const beats = this.getBeats()
        const filteredBeats = beats.filter((beat) => beat.id !== Number.parseInt(id))
        localStorage.setItem("beats", JSON.stringify(filteredBeats))
        return true
      } catch (e) {
        console.error("[v0] Error deleting beat:", e)
        return false
      }
    },

    incrementBeatPlays(id) {
      try {
        const beats = this.getBeats()
        const index = beats.findIndex((beat) => beat.id === Number.parseInt(id))
        if (index !== -1) {
          beats[index].plays = (beats[index].plays || 0) + 1
          localStorage.setItem("beats", JSON.stringify(beats))
          return beats[index]
        }
        return null
      } catch (e) {
        console.error("[v0] Error incrementing plays:", e)
        return null
      }
    },

    toggleBeatLike(id, userId) {
      try {
        const beats = this.getBeats()
        const index = beats.findIndex((beat) => beat.id === Number.parseInt(id))
        if (index !== -1) {
          if (!beats[index].likedBy) {
            beats[index].likedBy = []
          }

          const userLikedIndex = beats[index].likedBy.indexOf(userId)
          if (userLikedIndex === -1) {
            beats[index].likedBy.push(userId)
            beats[index].likes = (beats[index].likes || 0) + 1
          } else {
            beats[index].likedBy.splice(userLikedIndex, 1)
            beats[index].likes = Math.max(0, (beats[index].likes || 0) - 1)
          }

          localStorage.setItem("beats", JSON.stringify(beats))
          return beats[index]
        }
        return null
      } catch (e) {
        console.error("[v0] Error toggling like:", e)
        return null
      }
    },

    searchBeats(query, filters = {}) {
      try {
        let beats = this.getBeats()

        // Text search
        if (query) {
          const searchQuery = query.toLowerCase()
          beats = beats.filter(
            (beat) =>
              beat.title.toLowerCase().includes(searchQuery) ||
              beat.artist.toLowerCase().includes(searchQuery) ||
              beat.genre.toLowerCase().includes(searchQuery) ||
              (beat.tags && beat.tags.some((tag) => tag.toLowerCase().includes(searchQuery))),
          )
        }

        // Genre filter
        if (filters.genre && filters.genre !== "all") {
          beats = beats.filter((beat) => beat.genre === filters.genre)
        }

        // Price range filter
        if (filters.minPrice !== undefined) {
          beats = beats.filter((beat) => beat.price >= filters.minPrice)
        }
        if (filters.maxPrice !== undefined) {
          beats = beats.filter((beat) => beat.price <= filters.maxPrice)
        }

        // BPM range filter
        if (filters.minBpm !== undefined) {
          beats = beats.filter((beat) => beat.bpm >= filters.minBpm)
        }
        if (filters.maxBpm !== undefined) {
          beats = beats.filter((beat) => beat.bpm <= filters.maxBpm)
        }

        // Sort
        if (filters.sortBy) {
          switch (filters.sortBy) {
            case "newest":
              beats.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              break
            case "oldest":
              beats.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
              break
            case "price-low":
              beats.sort((a, b) => a.price - b.price)
              break
            case "price-high":
              beats.sort((a, b) => b.price - a.price)
              break
            case "popular":
              beats.sort((a, b) => (b.plays || 0) - (a.plays || 0))
              break
            case "liked":
              beats.sort((a, b) => (b.likes || 0) - (a.likes || 0))
              break
          }
        }

        return beats
      } catch (e) {
        console.error("[v0] Error searching beats:", e)
        return []
      }
    },

    // ===== CART METHODS =====
    getCart() {
      try {
        return JSON.parse(localStorage.getItem("cart") || "[]")
      } catch (e) {
        console.error("[v0] Error getting cart:", e)
        return []
      }
    },

    addToCart(beatId) {
      try {
        const cart = this.getCart()
        const id = Number.parseInt(beatId)
        if (!cart.includes(id)) {
          cart.push(id)
          localStorage.setItem("cart", JSON.stringify(cart))
        }
        return cart
      } catch (e) {
        console.error("[v0] Error adding to cart:", e)
        return []
      }
    },

    removeFromCart(beatId) {
      try {
        const cart = this.getCart()
        const id = Number.parseInt(beatId)
        const filteredCart = cart.filter((cartId) => cartId !== id)
        localStorage.setItem("cart", JSON.stringify(filteredCart))
        return filteredCart
      } catch (e) {
        console.error("[v0] Error removing from cart:", e)
        return []
      }
    },

    clearCart() {
      try {
        localStorage.setItem("cart", JSON.stringify([]))
        return []
      } catch (e) {
        console.error("[v0] Error clearing cart:", e)
        return []
      }
    },

    // ===== ORDER METHODS =====
    getOrders() {
      try {
        return JSON.parse(localStorage.getItem("orders") || "[]")
      } catch (e) {
        console.error("[v0] Error getting orders:", e)
        return []
      }
    },

    getOrdersByUserId(userId) {
      try {
        const orders = this.getOrders()
        return orders.filter((order) => order.userId === Number.parseInt(userId))
      } catch (e) {
        console.error("[v0] Error getting user orders:", e)
        return []
      }
    },

    createOrder(orderData) {
      try {
        const orders = this.getOrders()
        const newOrder = {
          id: Date.now(),
          ...orderData,
          status: orderData.status || "completed",
          createdAt: new Date().toISOString(),
        }
        orders.push(newOrder)
        localStorage.setItem("orders", JSON.stringify(orders))
        return newOrder
      } catch (e) {
        console.error("[v0] Error creating order:", e)
        return null
      }
    },

    updateOrderStatus(id, status) {
      try {
        const orders = this.getOrders()
        const index = orders.findIndex((order) => order.id === Number.parseInt(id))
        if (index !== -1) {
          orders[index].status = status
          orders[index].updatedAt = new Date().toISOString()
          localStorage.setItem("orders", JSON.stringify(orders))
          return orders[index]
        }
        return null
      } catch (e) {
        console.error("[v0] Error updating order status:", e)
        return null
      }
    },

    deleteOrder(id) {
      try {
        const orders = this.getOrders()
        const filteredOrders = orders.filter((order) => order.id !== Number.parseInt(id))
        localStorage.setItem("orders", JSON.stringify(filteredOrders))
        return true
      } catch (e) {
        console.error("[v0] Error deleting order:", e)
        return false
      }
    },

    // ===== ANALYTICS METHODS =====
    getAnalytics() {
      try {
        const users = this.getUsers()
        const beats = this.getBeats()
        const orders = this.getOrders()

        const totalUsers = users.length
        const totalBeats = beats.length
        const totalOrders = orders.length
        const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
        const totalPlays = beats.reduce((sum, beat) => sum + (beat.plays || 0), 0)

        // Genre distribution
        const genreStats = {}
        beats.forEach((beat) => {
          genreStats[beat.genre] = (genreStats[beat.genre] || 0) + 1
        })

        // Monthly revenue (last 12 months)
        const monthlyRevenue = {}
        const now = new Date()
        for (let i = 11; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const monthKey = date.toISOString().slice(0, 7)
          monthlyRevenue[monthKey] = 0
        }

        orders.forEach((order) => {
          const orderMonth = order.createdAt.slice(0, 7)
          if (monthlyRevenue.hasOwnProperty(orderMonth)) {
            monthlyRevenue[orderMonth] += order.total || 0
          }
        })

        return {
          totalUsers,
          totalBeats,
          totalOrders,
          totalRevenue,
          totalPlays,
          genreStats,
          monthlyRevenue,
          topBeats: beats.sort((a, b) => (b.plays || 0) - (a.plays || 0)).slice(0, 5),
          recentOrders: orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10),
        }
      } catch (e) {
        console.error("[v0] Error getting analytics:", e)
        return {
          totalUsers: 0,
          totalBeats: 0,
          totalOrders: 0,
          totalRevenue: 0,
          totalPlays: 0,
          genreStats: {},
          monthlyRevenue: {},
          topBeats: [],
          recentOrders: [],
        }
      }
    },

    // ===== UTILITY METHODS =====
    exportData() {
      try {
        return {
          users: this.getUsers(),
          beats: this.getBeats(),
          orders: this.getOrders(),
          exportDate: new Date().toISOString(),
        }
      } catch (e) {
        console.error("[v0] Error exporting data:", e)
        return null
      }
    },

    importData(data) {
      try {
        if (data.users) localStorage.setItem("users", JSON.stringify(data.users))
        if (data.beats) localStorage.setItem("beats", JSON.stringify(data.beats))
        if (data.orders) localStorage.setItem("orders", JSON.stringify(data.orders))
        return true
      } catch (e) {
        console.error("[v0] Error importing data:", e)
        return false
      }
    },

    clearAllData() {
      try {
        localStorage.removeItem("users")
        localStorage.removeItem("beats")
        localStorage.removeItem("cart")
        localStorage.removeItem("orders")
        this.init()
        return true
      } catch (e) {
        console.error("[v0] Error clearing data:", e)
        return false
      }
    },
  }

  // Initialize database immediately
  DB.init()

  // Export to global scope
  window.db = DB

  console.log("[v0] Database module loaded and ready")
  console.log("[v0] Available methods:", Object.keys(DB))
})()
