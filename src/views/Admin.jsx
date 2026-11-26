import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';

export default function Admin({ products, onSaveProduct, onDeleteProduct, onLogout }) {
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'orders'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const toast = useToast();

  // Estados para modal de confirmación de eliminación
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const [prodId, setProdId] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('Fritos');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      toast.error('Error al cargar pedidos de la base de datos');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders();
    }
  }, [activeTab]);

  const handleEditClick = (prod) => {
    setProdId(prod.id);
    setName(prod.name);
    setPrice(prod.price);
    setStock(prod.stock);
    setCategory(prod.category);
    setImage(prod.image);
    setDescription(prod.description);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast.info(`Editando producto: "${prod.name}"`);
  };

  const handleResetForm = () => {
    setProdId('');
    setName('');
    setPrice('');
    setStock('');
    setCategory('Fritos');
    setImage('');
    setDescription('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProduct({
      id: prodId ? parseInt(prodId) : null,
      name,
      price: parseFloat(price),
      stock: parseInt(stock),
      category,
      image,
      description
    });
    handleResetForm();
  };

  const handlePromptDelete = (prod) => {
    setProductToDelete(prod);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (productToDelete) {
      onDeleteProduct(productToDelete.id);
      setProductToDelete(null);
    }
  };

  // CAMBIO DE ESTADO DE PEDIDOS POR EL ADMIN
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
      );
      toast.success(`Pedido #${orderId} actualizado a: ${newStatus}`);
    } catch (err) {
      toast.error('No se pudo actualizar el estado del pedido');
    }
  };

  return (
    <div className="page-view active">
      <div className="admin-wrapper">
        <aside className="admin-sidebar">
          <h2 className="admin-brand">PAPIMARKET ADMIN</h2>
          <ul className="admin-menu">
            <li className={activeTab === 'inventory' ? 'active' : ''}>
              <a href="#inventario" onClick={(e) => { e.preventDefault(); setActiveTab('inventory'); }}>
                <i className="fa-solid fa-box"></i> Inventario de Productos
              </a>
            </li>
            <li className={activeTab === 'orders' ? 'active' : ''}>
              <a href="#pedidos" onClick={(e) => { e.preventDefault(); setActiveTab('orders'); }}>
                <i className="fa-solid fa-receipt"></i> Pedidos Recibidos ({orders.length})
              </a>
            </li>
            <li>
              <a href="#logout" onClick={(e) => { e.preventDefault(); onLogout(); }}>
                <i className="fa-solid fa-right-from-bracket"></i> Cerrar sesión
              </a>
            </li>
          </ul>
        </aside>

        <section className="admin-content">
          <div className="admin-top">
            <h2>
              {activeTab === 'inventory' ? 'GESTIÓN DE INVENTARIO Y PRODUCTOS' : 'GESTIÓN DE PEDIDOS Y ESTADOS'}
            </h2>
            <span className="role-badge">Base de Datos: SQLite (Conectada)</span>
          </div>

          {activeTab === 'inventory' ? (
            <>
              <div className="admin-card">
                <h3>{prodId ? `✏️ Editando Producto ID: ${prodId}` : '➕ Crear Nuevo Producto en Base de Datos'}</h3>
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre del producto</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        required 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        placeholder="Ej. Empanadas de Pollo"
                      />
                    </div>
                    <div className="form-group">
                      <label>Precio ($)</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        required 
                        min="0"
                        value={price} 
                        onChange={(e) => setPrice(e.target.value)} 
                        placeholder="Ej. 3000"
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock Disponible (Unidades)</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        required 
                        min="0" 
                        value={stock} 
                        onChange={(e) => setStock(e.target.value)} 
                        placeholder="Ej. 15"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Categoría</label>
                      <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="Fritos">Fritos</option>
                        <option value="Harinas">Harinas</option>
                        <option value="Combos">Combos</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>URL o Ruta de Imagen</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        required 
                        value={image} 
                        onChange={(e) => setImage(e.target.value)} 
                        placeholder="/imagenes/Eapa.jpg o https://..."
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Descripción</label>
                    <textarea 
                      className="form-input" 
                      rows="2" 
                      required 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Descripción detallada del producto..."
                    ></textarea>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      {prodId ? 'Actualizar Cambios en BD' : 'Guardar en Base de Datos'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handleResetForm}>
                      Limpiar / Cancelar
                    </button>
                  </div>
                </form>
              </div>

              <div className="admin-card">
                <h3>Inventario Actual en Base de Datos ({products.length} productos)</h3>
                <div className="cart-table-wrapper">
                  <table className="cart-table">
                    <thead>
                      <tr>
                        <th>IMAGEN</th>
                        <th>NOMBRE</th>
                        <th>CATEGORÍA</th>
                        <th>PRECIO</th>
                        <th>STOCK</th>
                        <th>ESTADO</th>
                        <th>ACCIONES</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(prod => (
                        <tr key={prod.id}>
                          <td>
                            <img 
                              src={prod.image} 
                              alt={prod.name} 
                              style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '4px' }} 
                            />
                          </td>
                          <td><strong>{prod.name}</strong></td>
                          <td>{prod.category}</td>
                          <td>${Number(prod.price).toLocaleString('es-CO')}</td>
                          <td><strong>{prod.stock} un.</strong></td>
                          <td>
                            <span className={prod.stock > 0 ? 'badge-disponible' : 'badge-agotado'}>
                              {prod.stock > 0 ? 'Disponible' : 'Agotado'}
                            </span>
                          </td>
                          <td style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <button className="btn-outline-sm" onClick={() => handleEditClick(prod)}>
                              Editar
                            </button>
                            <button 
                              className="btn-outline-sm" 
                              style={{ color: '#d9534f', borderColor: '#d9534f' }} 
                              onClick={() => handlePromptDelete(prod)}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Gestión de Estados de Pedidos</h3>
                  <small style={{ color: 'var(--color-text-muted)' }}>
                    Puedes cambiar el estado de cada pedido para que el cliente lo vea en su sección "Mis Pedidos".
                  </small>
                </div>
                <button className="btn-outline-sm" onClick={loadOrders} disabled={loadingOrders}>
                  <i className={`fa-solid fa-rotate-right ${loadingOrders ? 'fa-spin' : ''}`}></i> Actualizar
                </button>
              </div>

              {loadingOrders ? (
                <p>Cargando pedidos...</p>
              ) : orders.length === 0 ? (
                <p>Aún no se han recibido pedidos. Realiza compras desde el carrito para verlas aquí.</p>
              ) : (
                <div className="cart-table-wrapper">
                  <table className="cart-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>FECHA</th>
                        <th>CLIENTE</th>
                        <th>CONTACTO</th>
                        <th>DIRECCIÓN</th>
                        <th>MÉTODO</th>
                        <th>PRODUCTOS</th>
                        <th>TOTAL</th>
                        <th>CAMBIAR ESTADO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id}>
                          <td><strong>#{order.id}</strong></td>
                          <td><small>{new Date(order.created_at).toLocaleString('es-CO')}</small></td>
                          <td>{order.user_email}</td>
                          <td>{order.phone}</td>
                          <td>{order.address}</td>
                          <td><span className="product-cat-tag">{order.payment_method}</span></td>
                          <td>
                            <ul style={{ margin: 0, paddingLeft: '15px', fontSize: '0.85rem' }}>
                              {order.items?.map(item => (
                                <li key={item.id}>
                                  {item.product_name} x {item.quantity} (${Number(item.price).toLocaleString('es-CO')})
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td><strong>${Number(order.total).toLocaleString('es-CO')}</strong></td>
                          <td>
                            <select
                              className="status-select-input"
                              value={order.status || 'Pendiente'}
                              onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            >
                              <option value="Pendiente">⏳ Pendiente</option>
                              <option value="En preparación">🍳 En preparación</option>
                              <option value="En camino">🛵 En camino</option>
                              <option value="Entregado">✅ Entregado</option>
                              <option value="Cancelado">❌ Cancelado</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* MODAL DE CONFIRMACIÓN ELEGANTE */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="¿Eliminar producto?"
        message={`¿Estás seguro de que deseas eliminar permanentemente "${productToDelete?.name}" de la base de datos? Esta acción no se puede deshacer.`}
        confirmText="Eliminar producto"
        cancelText="Conservar"
        danger={true}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
