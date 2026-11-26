import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta al archivo de la base de datos SQLite
const DB_PATH = path.join(__dirname, 'papimarket.sqlite');

const db = new DatabaseSync(DB_PATH);

// Habilitar claves foráneas
db.exec('PRAGMA foreign_keys = ON;');

// Crear tablas
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Disponible',
      image TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'buyer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      discount REAL DEFAULT 0,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Completado',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  // Sembrar productos iniciales si la tabla está vacía
  const countStmt = db.prepare('SELECT COUNT(*) as count FROM products');
  const result = countStmt.get();

  if (result.count === 0) {
    const seedProducts = [
      {
        name: "Empanaditas De Iglesia",
        category: "Fritos",
        price: 2500,
        stock: 10,
        status: "Disponible",
        image: "/imagenes/Eapa.jpg",
        description: "Empanadas pequeñas artesanales rellenas de papa y carne sazonada al estilo antioqueño."
      },
      {
        name: "Palitos De Queso",
        category: "Fritos",
        price: 2200,
        stock: 5,
        status: "Disponible",
        image: "/imagenes/palito.jpg",
        description: "Deditos de queso crujientes envueltos en masa hojaldrada artesanal."
      },
      {
        name: "Arepa Rellena",
        category: "Harinas",
        price: 4500,
        stock: 8,
        status: "Disponible",
        image: "/imagenes/arepa.jpg",
        description: "Arepa de maíz petacón rellena de abundante queso mozzarella fundido."
      },
      {
        name: "Pan Brioche",
        category: "Harinas",
        price: 3500,
        stock: 12,
        status: "Disponible",
        image: "/imagenes/pan.jpg",
        description: "Pan brioche artesanal suave, horneado diariamente con mantequilla."
      },
      {
        name: "Pan De Arequipe",
        category: "Harinas",
        price: 3800,
        stock: 7,
        status: "Disponible",
        image: "/imagenes/images.jpg",
        description: "Pan suave relleno de arequipe tradicional colombiano."
      },
      {
        name: "Combo Fiesta",
        category: "Combos",
        price: 49900,
        stock: 4,
        status: "Disponible",
        image: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=500&q=80",
        description: "Incluye 20 palitos de queso, 20 empanaditas y salsa de la casa."
      }
    ];

    const insertProd = db.prepare(`
      INSERT INTO products (name, category, price, stock, status, image, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const prod of seedProducts) {
      insertProd.run(
        prod.name,
        prod.category,
        prod.price,
        prod.stock,
        prod.status,
        prod.image,
        prod.description
      );
    }
    console.log('📦 Base de datos inicializada con productos por defecto.');
  }

  // Sembrar usuarios iniciales si la tabla está vacía
  const userCountStmt = db.prepare('SELECT COUNT(*) as count FROM users');
  const userResult = userCountStmt.get();

  if (userResult.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `);

    // Usuario administrador y usuario cliente
    insertUser.run('Administrador', 'admin@papimarket.com', 'admin123', 'admin');
    insertUser.run('Cliente de Prueba', 'cliente@papimarket.com', '123456', 'buyer');

    console.log('👤 Usuarios iniciales creados (admin@papimarket.com / admin123).');
  }
}

export default db;
