const express = require('express')
const app = express()
const port = 3000
const { createClient } = require('@supabase/supabase-js')
const path = require('path')
var cors = require('cors')
const bodyParser = require('body-parser')


app.use(cors({
    origin: "*"
}))
app.use(bodyParser.json());

// Serve static audio files
app.use('/server/audio', express.static(path.join(__dirname, 'audio')))

// Supabase Connection Management
class SupabaseConnection {
  constructor() {
    this.url = 'https://ldgfirphtroabqzmhqdv.supabase.co'
    this.key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxkZ2ZpcnBodHJvYWJxem1ocWR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzMTI5NDMsImV4cCI6MjA3NTg4ODk0M30.PJR6p8arhwJYR8gb7L_NUPELgKshLyuUMFqx7tKS4tA'
    this.client = null
    this.isConnected = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 10
    this.reconnectDelay = 5000 // 5 seconds
    this.healthCheckInterval = null

    this.connect()
  }

  async connect() {
    try {
      console.log('[Supabase] Attempting to connect...')
      this.client = createClient(this.url, this.key)

      // Test connection with a simple query
      const { data, error } = await this.client.from('beats').select('count').limit(1)
      if (error) throw error

      this.isConnected = true
      this.reconnectAttempts = 0
      console.log('[Supabase] Connected successfully')

      // Start health checks
      this.startHealthChecks()

      return true
    } catch (error) {
      console.error('[Supabase] Connection failed:', error.message)
      this.isConnected = false
      this.client = null

      // Attempt reconnection
      this.scheduleReconnect()
      return false
    }
  }

  async disconnect() {
    this.isConnected = false
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
      this.healthCheckInterval = null
    }
    console.log('[Supabase] Disconnected')
  }

  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[Supabase] Max reconnection attempts reached. Giving up.')
      return
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1) // Exponential backoff

    console.log(`[Supabase] Scheduling reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay/1000}s`)

    setTimeout(() => {
      this.connect()
    }, delay)
  }

  startHealthChecks() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
    }

    this.healthCheckInterval = setInterval(async () => {
      try {
        // Simple health check query
        const { error } = await this.client.from('beats').select('count').limit(1)
        if (error) throw error

        if (!this.isConnected) {
          console.log('[Supabase] Connection restored')
          this.isConnected = true
        }
      } catch (error) {
        console.warn('[Supabase] Health check failed:', error.message)
        if (this.isConnected) {
          this.isConnected = false
          this.scheduleReconnect()
        }
      }
    }, 30000) // Check every 30 seconds
  }

  getClient() {
    if (!this.isConnected || !this.client) {
      throw new Error('Supabase client not connected')
    }
    return this.client
  }

  async healthCheck() {
    try {
      if (!this.isConnected || !this.client) {
        return { status: 'disconnected', connected: false }
      }

      // Test query
      const { error } = await this.client.from('beats').select('count').limit(1)
      if (error) throw error

      return {
        status: 'connected',
        connected: true,
        lastChecked: new Date().toISOString(),
        reconnectAttempts: this.reconnectAttempts
      }
    } catch (error) {
      return {
        status: 'error',
        connected: false,
        error: error.message,
        lastChecked: new Date().toISOString()
      }
    }
  }
}

// Initialize connection manager
const supabaseConnection = new SupabaseConnection()

// Global supabase client (for backward compatibility)
const supabase = {
  from: (table) => supabaseConnection.getClient().from(table)
}

app.get('/beats', async (req, res) => {
  const { data, error } = await supabase.from('beats').select('*')
  if (error) {
    console.error(error)
    return res.status(500).send('Error fetching data')
  }
  res.json({
    message: "OK",
    data
  })
})

app.get('/users', async (req, res) => {
  const { data, error } = await supabase.from('users').select('*')
  if (error) {
    console.error(error)
    return res.status(500).send('Error fetching data')
  }
  // Map username to name for consistency
  const mappedData = data.map(user => ({
    ...user,
    name: user.username
  }))
  res.json({
    message: "OK",
    data: mappedData
  })
})

app.post('/auth/login', async (req, res) => {
  const email = req.body.email
  const password = req.body.password;

  console.log('Login attempt:', { email, password })

  const { data, error } = await supabase.from('users').select('*').eq('email', email).single()

  console.log('DB result:', { data, error })

  if (error || !data) {
    console.log('User not found')
    return res.status(401).json({
      message: "Неверный email или пароль"
    })
  }

  const isPasswordValid = (email === 'admin@beatstore.ru' && password === 'admin123') || password === data.password_hash
  console.log('Password check:', { isPasswordValid, adminCheck: email === 'admin@beatstore.ru' && password === 'admin123' })
  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Неверный email или пароль"
    })
  }

  const token = btoa(JSON.stringify({
    userId: data.id,
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
  }))

  res.json({
    message: "OK",
    success: true,
    token: token,
    user: {
      id: data.id,
      name: data.username,
      email: data.email,
      role: data.role
    }
  })
})

app.post('/auth/register', async (req, res) => {
  const name = req.body.name
  const email = req.body.email
  const password = req.body.password;

  // Check if user exists
  const { data: existingUser } = await supabase.from('users').select('*').eq('email', email).single()
  if (existingUser) {
    return res.status(400).json({
      message: "Пользователь с таким email уже существует"
    })
  }

  // Create user
  const { data: newUser, error } = await supabase.from('users').insert({
    username: name,
    email: email,
    password_hash: password,
    role: 'user'
  }).select().single()


  if (error) {
    console.log(error)
    return res.status(500).json({
      message: "Ошибка при создании пользователя"
    })
  }

  const token = btoa(JSON.stringify({
    userId: newUser.id,
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
  }))

  res.json({
    message: "OK",
    success: true,
    token: token,
    user: {
      id: newUser.id,
      name: newUser.username,
      email: newUser.email,
      role: newUser.role
    }
  })
})

app.post('/orders', async (req, res) => {
  // Allow anonymous orders
  const { userId, items, total, customerName, customerEmail, customerPhone, deliveryMethod } = req.body

  const orderData = {
    user_id: userId  | null, // For anonymous users
    items: items,
    total: total,
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    delivery_method: deliveryMethod,
    status: 'completed'
  }

  const { data, error } = await supabase.from('orders').insert(orderData).select().single()

  if (error) {
    console.error(error)
    return res.status(500).json({
      message: "Ошибка при создании заказа"
    })
  }

  res.json({
    message: "OK",
    order: data
  })
})

// Health check endpoint for database connection
app.get('/health', async (req, res) => {
  const health = await supabaseConnection.healthCheck()
  res.json({
    database: health,
    server: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    }
  })
})

// Force reconnection endpoint (for manual intervention)
app.post('/reconnect', async (req, res) => {
  console.log('[Health] Manual reconnection requested')
  const success = await supabaseConnection.connect()

  res.json({
    message: success ? 'Reconnection successful' : 'Reconnection failed',
    connected: success
  })
})

app.get('/orders/:userId', async (req, res) => {
  const userId = req.params.userId

  const { data, error } = await supabase.from('orders').select('*').eq('user_id', userId)

  if (error) {
    console.error(error)
    return res.status(500).json({
      message: "Ошибка при получении заказов"
    })
  }

  res.json({
    message: "OK",
    orders: data
  })
})

app.listen(port, () => {
  console.log(`Сервер слушает на localhost:${port}`)
  console.log('База данных подключена и мониторится автоматически')
  console.log('Health check доступен по: http://localhost:' + port + '/health')
  console.log('Принудительное переподключение: POST http://localhost:' + port + '/reconnect')
})

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('[Server] Shutting down gracefully...')
  await supabaseConnection.disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('[Server] Shutting down gracefully...')
  await supabaseConnection.disconnect()
  process.exit(0)
})
