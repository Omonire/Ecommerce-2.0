const API_BASE = import.meta.env.VITE_API_URL || '/api'

function getToken() {
  return localStorage.getItem('shopnest_token')
}

function setToken(token) {
  localStorage.setItem('shopnest_token', token)
}

function clearToken() {
  localStorage.removeItem('shopnest_token')
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json()
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

// ──────────── AUTH ────────────

export const auth = {
  async signup(email, password, name) {
    const data = await request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    })
    setToken(data.access_token)
    return data
  },

  async login(email, password) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(data.access_token)
    return data
  },

  async me() {
    return request('/auth/me')
  },

  logout() {
    clearToken()
  },

  isAuthenticated() {
    return !!getToken()
  },
}

// ──────────── STORES ────────────

export const stores = {
  async create(data) {
    return request('/stores', { method: 'POST', body: JSON.stringify(data) })
  },

  async mine() {
    return request('/stores/mine')
  },

  async updateMine(data) {
    return request('/stores/mine', { method: 'PUT', body: JSON.stringify(data) })
  },

  async getBySlug(slug) {
    return request(`/stores/by-slug/${slug}`)
  },
}

// ──────────── PRODUCTS (authenticated) ────────────

export const products = {
  async list({ page = 1, search = '', category = '' } = {}) {
    const params = new URLSearchParams({ page, per_page: 20 })
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    return request(`/products?${params}`)
  },

  async create(data) {
    return request('/products', { method: 'POST', body: JSON.stringify(data) })
  },

  async get(id) {
    return request(`/products/${id}`)
  },

  async update(id, data) {
    return request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) })
  },

  async remove(id) {
    return request(`/products/${id}`, { method: 'DELETE' })
  },
}

// ──────────── REVIEWS ────────────

export const reviews = {
  async list(productId) {
    return request(`/products/${productId}/reviews`)
  },

  async create(productId, data) {
    return request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
}

// ──────────── ORDERS (authenticated) ────────────

export const orders = {
  async list({ page = 1, status = '' } = {}) {
    const params = new URLSearchParams({ page })
    if (status) params.set('status', status)
    return request(`/orders?${params}`)
  },

  async update(id, data) {
    return request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) })
  },
}

// ──────────── PUBLIC ORDER (no auth) ────────────

export const publicAPI = {
  async createOrder(data) {
    return request('/orders/public/create', { method: 'POST', body: JSON.stringify(data) })
  },

  async storeProducts(slug, { page = 1, category = '', search = '', sort = 'newest' } = {}) {
    const params = new URLSearchParams({ page })
    if (category) params.set('category', category)
    if (search) params.set('search', search)
    if (sort) params.set('sort', sort)
    return request(`/public/store/${slug}/products?${params}`)
  },

  async validateCoupon(slug, code, cartTotal) {
    return request(`/public/store/${slug}/validate-coupon`, {
      method: 'POST',
      body: JSON.stringify({ code, cart_total: cartTotal }),
    })
  },
}

// ──────────── COUPONS ────────────

export const coupons = {
  async list() {
    return request('/coupons')
  },

  async create(data) {
    return request('/coupons', { method: 'POST', body: JSON.stringify(data) })
  },

  async remove(id) {
    return request(`/coupons/${id}`, { method: 'DELETE' })
  },
}

// ──────────── CUSTOMERS ────────────

export const customers = {
  async list() {
    return request('/customers')
  },
}

// ──────────── ANALYTICS ────────────

export const analytics = {
  async overview() {
    return request('/analytics/overview')
  },

  async revenueByStatus() {
    return request('/analytics/revenue-by-status')
  },

  async topProducts() {
    return request('/analytics/top-products')
  },
}

// ──────────── BILLING ────────────

export const billing = {
  async plans() {
    return request('/billing/plans')
  },

  async current() {
    return request('/billing/current')
  },

  async checkout(plan, callbackUrl) {
    return request('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan, callback_url: callbackUrl }),
    })
  },
}
