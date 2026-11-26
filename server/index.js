import express from 'express';
import cors from 'cors';
import db, { initDB } from './db.js';

// Inicializar la base de datos
initDB();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ---------------------------------------------
// ENDPOINTS DE PRODUCTOS
// ---------------------------------------------

// Obtener todos los productos
app.get('/api/products', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products ORDER BY id ASC');
    const products = stmt.all();
    res.json(products);
  } catch (err) {
    console.error('Error al obtener productos:', err);
    res.status(500).json({ error: 'Error al consultar productos' });
  }
});

// Obtener un producto por ID
app.get('/api/products/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const product = stmt.get(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar el producto' });
  }
});

// Crear un nuevo producto
app.post('/api/products', (req, res) => {
  try {
    const { name, category, price, stock, image, description } = req.body;
    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Nombre, precio y stock son obligatorios' });
    }

    const numPrice = parseFloat(price);
    const numStock = parseInt(stock, 10);
    const status = numStock > 0 ? 'Disponible' : 'Agotado';
    const finalImage = image || '/imagenes/Eapa.jpg';
    const finalCategory = category || 'Fritos';

    const stmt = db.prepare(`
      INSERT INTO products (name, category, price, stock, status, image, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(name, finalCategory, numPrice, numStock, status, finalImage, description || '');
    const newProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json(newProduct);
  } catch (err) {
    console.error('Error al crear producto:', err);
    res.status(500).json({ error: 'Error al guardar el producto en la base de datos' });
  }
});

// Actualizar un producto existente
app.put('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, stock, image, description } = req.body;

    const numPrice = parseFloat(price);
    const numStock = parseInt(stock, 10);
    const status = numStock > 0 ? 'Disponible' : 'Agotado';

    const stmt = db.prepare(`
      UPDATE products 
      SET name = ?, category = ?, price = ?, stock = ?, status = ?, image = ?, description = ?
      WHERE id = ?
    `);

    const result = stmt.run(name, category, numPrice, numStock, status, image, description, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Producto no encontrado para actualizar' });
    }

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    console.error('Error al actualizar producto:', err);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

// Eliminar un producto
app.delete('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM products WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ message: 'Producto eliminado exitosamente', id: Number(id) });
  } catch (err) {
    console.error('Error al eliminar producto:', err);
    res.status(500).json({ error: 'Error al eliminar el producto' });
  }
});

// ---------------------------------------------
// ENDPOINTS DE AUTENTICACIÓN Y USUARIOS
// ---------------------------------------------

// Registro de usuario
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const checkStmt = db.prepare('SELECT id FROM users WHERE email = ?');
    const existing = checkStmt.get(email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'Ya existe un usuario registrado con ese correo' });
    }

    const finalRole = role === 'admin' ? 'admin' : 'buyer';
    const insertStmt = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `);

    const result = insertStmt.run(name, email.toLowerCase(), password, finalRole);
    const user = { id: result.lastInsertRowid, name, email: email.toLowerCase(), role: finalRole };

    res.status(201).json(user);
  } catch (err) {
    console.error('Error en registro:', err);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// Login de usuario
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Correo y contraseña requeridos' });
    }

    const stmt = db.prepare('SELECT id, name, email, password, role FROM users WHERE email = ?');
    const user = stmt.get(email.toLowerCase());

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Credenciales inválidas. Verifica tu correo y contraseña.' });
    }

    const { password: _, ...userSafe } = user;
    res.json(userSafe);
  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ error: 'Error en el inicio de sesión' });
  }
});

// ---------------------------------------------
// ENDPOINTS DE PEDIDOS (ORDERS & CHECKOUT)
// ---------------------------------------------

// Listar todos los pedidos con sus items (para el panel admin)
app.get('/api/orders', (req, res) => {
  try {
    const ordersStmt = db.prepare('SELECT * FROM orders ORDER BY created_at DESC');
    const orders = ordersStmt.all();

    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const fullOrders = orders.map(order => {
      const items = itemsStmt.all(order.id);
      return { ...order, items };
    });

    res.json(fullOrders);
  } catch (err) {
    console.error('Error al obtener pedidos:', err);
    res.status(500).json({ error: 'Error al consultar pedidos' });
  }
});

// Obtener pedidos de un usuario específico (para la vista Mis Pedidos)
app.get('/api/orders/user/:email', (req, res) => {
  try {
    const { email } = req.params;
    const ordersStmt = db.prepare('SELECT * FROM orders WHERE LOWER(user_email) = ? ORDER BY created_at DESC');
    const orders = ordersStmt.all(email.toLowerCase());

    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const fullOrders = orders.map(order => {
      const items = itemsStmt.all(order.id);
      return { ...order, items };
    });

    res.json(fullOrders);
  } catch (err) {
    console.error('Error al consultar pedidos del usuario:', err);
    res.status(500).json({ error: 'Error al consultar pedidos del usuario' });
  }
});

// Actualizar estado del pedido (para el panel admin)
app.patch('/api/orders/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'El estado es requerido' });
    }

    const stmt = db.prepare('UPDATE orders SET status = ? WHERE id = ?');
    const result = stmt.run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    res.json({ message: 'Estado actualizado correctamente', id: Number(id), status });
  } catch (err) {
    console.error('Error al actualizar estado del pedido:', err);
    res.status(500).json({ error: 'Error al actualizar el estado del pedido' });
  }
});

// Crear un pedido y descontar el stock atómicamente
app.post('/api/orders', (req, res) => {
  try {
    const { user_email, address, phone, payment_method, discount, total, items } = req.body;

    if (!address || !phone || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Faltan datos obligatorios del pedido o el carrito está vacío' });
    }

    // Validar stock antes de procesar
    const checkStockStmt = db.prepare('SELECT id, name, stock FROM products WHERE id = ?');
    for (const item of items) {
      const prod = checkStockStmt.get(item.id);
      if (!prod) {
        return res.status(400).json({ error: `El producto "${item.name}" ya no existe.` });
      }
      if (prod.stock < item.quantity) {
        return res.status(400).json({
          error: `Stock insuficiente para "${prod.name}". Disponible: ${prod.stock}, Solicitado: ${item.quantity}`
        });
      }
    }

    // Iniciar transacción
    db.exec('BEGIN TRANSACTION');

    try {
      const insertOrder = db.prepare(`
        INSERT INTO orders (user_email, address, phone, payment_method, discount, total, status)
        VALUES (?, ?, ?, ?, ?, ?, 'Pendiente')
      `);

      const orderResult = insertOrder.run(
        user_email || 'Invitado',
        address,
        phone,
        payment_method || 'nequi',
        discount || 0,
        total
      );

      const orderId = orderResult.lastInsertRowid;

      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, price, quantity)
        VALUES (?, ?, ?, ?, ?)
      `);

      const updateStock = db.prepare(`
        UPDATE products 
        SET stock = stock - ?, 
            status = CASE WHEN (stock - ?) <= 0 THEN 'Agotado' ELSE 'Disponible' END
        WHERE id = ?
      `);

      for (const item of items) {
        insertItem.run(orderId, item.id, item.name, item.price, item.quantity);
        updateStock.run(item.quantity, item.quantity, item.id);
      }

      db.exec('COMMIT');

      // Consultar productos actualizados para refrescar el frontend
      const updatedProducts = db.prepare('SELECT * FROM products ORDER BY id ASC').all();

      res.status(201).json({
        message: '¡Pedido registrado y stock descontado con éxito!',
        orderId,
        products: updatedProducts
      });
    } catch (txnError) {
      db.exec('ROLLBACK');
      throw txnError;
    }
  } catch (err) {
    console.error('Error al procesar el pedido:', err);
    res.status(500).json({ error: 'No se pudo procesar el pedido. Intenta nuevamente.' });
  }
});

// Puerto de escucha
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend PapiMarket con SQLite corriendo en: http://localhost:${PORT}`);
});
