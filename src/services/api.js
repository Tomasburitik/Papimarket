// Servicio para interactuar con la API REST y la Base de Datos SQLite

const API_BASE = '/api';

export const api = {
  // PRODUCTOS
  async getProducts() {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (!res.ok) throw new Error('Error al obtener productos');
      return await res.json();
    } catch (err) {
      console.warn('API no disponible o error, usando fallback local:', err);
      return null;
    }
  },

  async createProduct(productData) {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'No se pudo crear el producto');
    }
    return await res.json();
  },

  async updateProduct(id, productData) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'No se pudo actualizar el producto');
    }
    return await res.json();
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'No se pudo eliminar el producto');
    }
    return await res.json();
  },

  // AUTENTICACIÓN
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error al iniciar sesión');
    }
    return data;
  },

  async register(name, email, password, role) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error al registrar usuario');
    }
    return data;
  },

  // PEDIDOS
  async createOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error al procesar el pedido');
    }
    return data;
  },

  async getOrders() {
    try {
      const res = await fetch(`${API_BASE}/orders`);
      if (!res.ok) throw new Error('Error al obtener pedidos');
      return await res.json();
    } catch (err) {
      console.warn('Error al obtener pedidos de la base de datos:', err);
      return [];
    }
  },

  async getUserOrders(email) {
    try {
      const res = await fetch(`${API_BASE}/orders/user/${encodeURIComponent(email)}`);
      if (!res.ok) throw new Error('Error al obtener tus pedidos');
      return await res.json();
    } catch (err) {
      console.warn('Error al consultar pedidos del usuario:', err);
      return [];
    }
  },

  async updateOrderStatus(id, status) {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'No se pudo actualizar el estado del pedido');
    }
    return data;
  }
};
