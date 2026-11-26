import db from './db.js';

console.log('====================================================');
console.log('       CONTENIDO DE LA BASE DE DATOS PAPIMARKET     ');
console.log('====================================================\n');

// 1. PRODUCTOS
console.log('📦 TABLA: products');
const products = db.prepare('SELECT id, name, category, price, stock, status FROM products').all();
console.table(products);

// 2. USUARIOS
console.log('\n👤 TABLA: users');
const users = db.prepare('SELECT id, name, email, role, created_at FROM users').all();
console.table(users);

// 3. PEDIDOS
console.log('\n🧾 TABLA: orders');
const orders = db.prepare('SELECT id, user_email, address, phone, payment_method, total, status, created_at FROM orders').all();
if (orders.length === 0) {
  console.log('(Aún no hay pedidos registrados)');
} else {
  console.table(orders);
}

// 4. ITEMS DE PEDIDOS
console.log('\n🛒 TABLA: order_items');
const items = db.prepare('SELECT id, order_id, product_name, price, quantity FROM order_items').all();
if (items.length === 0) {
  console.log('(Aún no hay ítems de pedidos)');
} else {
  console.table(items);
}

console.log('\n====================================================');
console.log('Archivo físico: server/papimarket.sqlite');
console.log('====================================================');
