import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function MyOrders({ user, openAuthModal }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadUserOrders = async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await api.getUserOrders(user.email);
      setOrders(data);
    } catch (err) {
      toast.error('No se pudieron cargar tus pedidos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserOrders();
  }, [user]);

  const getStatusBadge = (status) => {
    const s = (status || 'Pendiente').toLowerCase();
    if (s.includes('pendiente')) return <span className="status-pill status-pendiente"><i className="fa-solid fa-clock"></i> Pendiente</span>;
    if (s.includes('preparac')) return <span className="status-pill status-preparacion"><i className="fa-solid fa-fire-burner"></i> En preparación</span>;
    if (s.includes('camino')) return <span className="status-pill status-camino"><i className="fa-solid fa-motorcycle"></i> En camino</span>;
    if (s.includes('entregado') || s.includes('completado')) return <span className="status-pill status-entregado"><i className="fa-solid fa-circle-check"></i> Entregado</span>;
    if (s.includes('cancel')) return <span className="status-pill status-cancelado"><i className="fa-solid fa-ban"></i> Cancelado</span>;
    return <span className="status-pill status-pendiente">{status}</span>;
  };

  const getStepClass = (currentStatus, stepIndex) => {
    const s = (currentStatus || 'Pendiente').toLowerCase();
    let currentStep = 1;
    if (s.includes('preparac')) currentStep = 2;
    if (s.includes('camino')) currentStep = 3;
    if (s.includes('entregado') || s.includes('completado')) currentStep = 4;
    if (s.includes('cancel')) return 'cancelled';

    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'active';
    return '';
  };

  if (!user) {
    return (
      <div className="page-view active">
        <div className="container section-padding" style={{ textAlign: 'center', maxWidth: '600px', margin: '40px auto' }}>
          <i className="fa-solid fa-user-lock" style={{ fontSize: '3rem', color: 'var(--color-secondary)', marginBottom: '15px' }}></i>
          <h2>Inicia sesión para ver tus pedidos</h2>
          <p style={{ color: 'var(--color-text-muted)', margin: '15px 0 25px' }}>
            Para rastrear tus compras y consultar el historial de domicilios, ingresa con tu cuenta de PapiMarket.
          </p>
          <button className="btn btn-primary" onClick={openAuthModal}>
            Iniciar Sesión / Registrarse
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-view active">
      <div className="container section-padding">
        <div className="orders-page-header">
          <div>
            <h2 className="section-title text-left">MIS PEDIDOS</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
              Historial de compras y seguimiento en vivo para <strong>{user.email}</strong>
            </p>
          </div>
          <button className="btn btn-outline-sm" onClick={loadUserOrders} disabled={loading}>
            <i className={`fa-solid fa-rotate-right ${loading ? 'fa-spin' : ''}`}></i> Actualizar estado
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--color-secondary)' }}></i>
            <p style={{ marginTop: '10px' }}>Consultando tus pedidos en la base de datos...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="admin-card" style={{ textAlign: 'center', padding: '50px 20px' }}>
            <i className="fa-solid fa-bag-shopping" style={{ fontSize: '3rem', color: '#ccc', marginBottom: '15px' }}></i>
            <h3>Aún no tienes pedidos registrados</h3>
            <p style={{ color: 'var(--color-text-muted)', margin: '10px 0 20px' }}>
              ¡Explora nuestros productos tradicionales paisas y haz tu primer pedido congelado!
            </p>
            <Link to="/catalogo" className="btn btn-primary">
              Ir al Catálogo de Productos
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <span className="order-id-badge">Pedido #{order.id}</span>
                    <span className="order-date-text" style={{ marginLeft: '12px' }}>
                      <i className="fa-regular fa-calendar"></i> {new Date(order.created_at).toLocaleString('es-CO')}
                    </span>
                  </div>
                  <div>
                    {getStatusBadge(order.status)}
                  </div>
                </div>

                {/* Stepper visual de progreso del pedido */}
                {!order.status?.toLowerCase().includes('cancel') && (
                  <div className="order-status-stepper">
                    <div className={`stepper-step ${getStepClass(order.status, 1)}`}>
                      <div className="stepper-circle">1</div>
                      <span className="stepper-label">Recibido</span>
                    </div>
                    <div className={`stepper-step ${getStepClass(order.status, 2)}`}>
                      <div className="stepper-circle">2</div>
                      <span className="stepper-label">En preparación</span>
                    </div>
                    <div className={`stepper-step ${getStepClass(order.status, 3)}`}>
                      <div className="stepper-circle">3</div>
                      <span className="stepper-label">En camino</span>
                    </div>
                    <div className={`stepper-step ${getStepClass(order.status, 4)}`}>
                      <div className="stepper-circle">4</div>
                      <span className="stepper-label">Entregado</span>
                    </div>
                  </div>
                )}

                <div className="order-body">
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '10px', color: 'var(--color-text-dark)' }}>
                    Productos Solicitados:
                  </h4>
                  <ul className="order-items-list">
                    {order.items?.map((item) => (
                      <li key={item.id} className="order-item-row">
                        <span>
                          <strong>{item.quantity}x</strong> {item.product_name}
                        </span>
                        <span>${(item.price * item.quantity).toLocaleString('es-CO')}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="order-info-footer">
                    <div className="order-delivery-meta">
                      <div><i className="fa-solid fa-location-dot"></i> <strong>Entrega:</strong> {order.address}</div>
                      <div><i className="fa-solid fa-phone"></i> <strong>Teléfono:</strong> {order.phone}</div>
                      <div>
                        <i className="fa-solid fa-wallet"></i> <strong>Método de pago:</strong>{' '}
                        <span style={{ textTransform: 'capitalize' }}>{order.payment_method}</span>
                      </div>
                      {order.discount > 0 && (
                        <div style={{ color: '#28a745' }}>
                          <i className="fa-solid fa-tag"></i> Descuento aplicado: -${Number(order.discount).toLocaleString('es-CO')}
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Total Pagado:</span>
                      <div className="order-total-price">
                        ${Number(order.total).toLocaleString('es-CO')}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
