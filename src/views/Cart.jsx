import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

export default function Cart({ 
  cart, 
  updateCartQty, 
  removeFromCart, 
  clearCart, 
  appliedPromo, 
  applyPromoCode, 
  isPromoUsed, 
  promoInputCode, 
  setPromoInputCode, 
  processCheckout 
}) {
  const toast = useToast();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('tarjeta'); // 'tarjeta' | 'efectivo' | 'nequi' | 'bancolombia'

  // Estados para tarjeta de crédito/débito
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Estado para efectivo
  const [cashChangeFor, setCashChangeFor] = useState('');

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const discount = appliedPromo ? subtotal * appliedPromo.rate : 0;
  const total = subtotal - discount;

  // Formatear número de tarjeta en bloques de 4 dígitos
  const handleCardNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').substring(0, 16);
    const parts = raw.match(/.{1,4}/g);
    setCardNumber(parts ? parts.join(' ') : '');
  };

  // Formatear fecha de expiración MM/AA
  const handleExpiryChange = (e) => {
    let raw = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (raw.length >= 3) {
      raw = raw.substring(0, 2) + '/' + raw.substring(2, 4);
    }
    setCardExpiry(raw);
  };

  // Detectar marca de tarjeta
  const getCardBrand = () => {
    const clean = cardNumber.replace(/\s/g, '');
    if (clean.startsWith('4')) return { name: 'VISA', color: '#1a1f71' };
    if (clean.startsWith('5')) return { name: 'Mastercard', color: '#eb001b' };
    if (clean.startsWith('3')) return { name: 'AMEX', color: '#007bc1' };
    return { name: 'CARD', color: '#ffffff' };
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.warning('Agrega al menos un producto al carrito para comprar.');
      return;
    }
    if (!address.trim()) {
      toast.warning('Por favor completa la dirección de entrega.');
      return;
    }
    if (!phone.trim() || phone.length < 7) {
      toast.warning('Ingresa un número de teléfono de contacto válido.');
      return;
    }

    let paymentDetail = paymentMethod;

    if (paymentMethod === 'tarjeta') {
      const cleanNum = cardNumber.replace(/\s/g, '');
      if (cleanNum.length < 15) {
        toast.error('Por favor ingresa un número de tarjeta válido (16 dígitos).');
        return;
      }
      if (!cardHolder.trim()) {
        toast.error('Ingresa el nombre del titular de la tarjeta.');
        return;
      }
      if (cardExpiry.length < 5) {
        toast.error('Ingresa la fecha de vencimiento (MM/AA).');
        return;
      }
      if (cardCvv.length < 3) {
        toast.error('Ingresa el código de seguridad CVV (3 dígitos).');
        return;
      }

      const last4 = cleanNum.slice(-4);
      paymentDetail = `Tarjeta ${getCardBrand().name} (**** ${last4})`;
    } else if (paymentMethod === 'efectivo') {
      paymentDetail = cashChangeFor 
        ? `Efectivo (Paga con: $${Number(cashChangeFor).toLocaleString('es-CO')})` 
        : 'Efectivo contra entrega';
    }

    processCheckout(address, phone, paymentDetail);
  };

  return (
    <div className="page-view active">
      <div className="container section-padding">
        <div className="cart-header-flex">
          <h2 className="section-title">TU CARRITO</h2>
          {cart.length > 0 && (
            <button className="btn btn-outline-sm" onClick={clearCart}>
              Vaciar carrito
            </button>
          )}
        </div>

        <div className="cart-checkout-layout">
          <div className="cart-left-col">
            <div className="cart-table-wrapper">
              <table className="cart-table">
                <thead>
                  <tr>
                    <th>PRODUCTO</th>
                    <th>PRECIO</th>
                    <th>CANTIDAD</th>
                    <th>SUBTOTAL</th>
                    <th>ACCIÓN</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center" style={{ padding: '40px 20px' }}>
                        <i className="fa-solid fa-cart-shopping" style={{ fontSize: '2.5rem', color: '#ccc', marginBottom: '10px', display: 'block' }}></i>
                        Tu carrito está vacío.
                        <div style={{ marginTop: '15px' }}>
                          <Link to="/catalogo" className="btn btn-primary">
                            Explorar Catálogo
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    cart.map(item => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td>${item.price.toLocaleString('es-CO')}</td>
                        <td>
                          <input 
                            type="number" 
                            min="1" 
                            max={item.stock}
                            value={item.quantity}
                            onChange={(e) => updateCartQty(item.id, e.target.value)}
                            style={{ width: '60px', textAlign: 'center', padding: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
                          />
                        </td>
                        <td>${(item.price * item.quantity).toLocaleString('es-CO')}</td>
                        <td>
                          <button className="btn-outline-sm" style={{ color: '#d9534f' }} onClick={() => removeFromCart(item.id)}>
                            Quitar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* DATOS DE ENTREGA */}
            <div className="delivery-card" style={{ marginTop: '20px' }}>
              <h3>DATOS DE ENTREGA</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="delivery-address">Dirección de entrega *</label>
                  <input 
                    type="text" 
                    id="delivery-address" 
                    className="form-input" 
                    placeholder="Ej. Calle 10 # 40-20, Poblado, Apto 302" 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="delivery-phone">Teléfono / WhatsApp *</label>
                  <input 
                    type="tel" 
                    id="delivery-phone" 
                    className="form-input" 
                    placeholder="3001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </div>
            </div>

            {/* SELECCIÓN Y FORMULARIO DE PAGO */}
            <div className="delivery-card" style={{ marginTop: '20px' }}>
              <h3>MÉTODO DE PAGO</h3>
              
              <div className="payment-options-grid">
                <button 
                  type="button" 
                  className={`payment-tab-btn ${paymentMethod === 'tarjeta' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('tarjeta')}
                >
                  <i className="fa-solid fa-credit-card"></i> Tarjeta Débito / Crédito
                </button>
                <button 
                  type="button" 
                  className={`payment-tab-btn ${paymentMethod === 'efectivo' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('efectivo')}
                >
                  <i className="fa-solid fa-money-bill-wave"></i> Efectivo (Contra entrega)
                </button>
                <button 
                  type="button" 
                  className={`payment-tab-btn ${paymentMethod === 'nequi' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('nequi')}
                >
                  <i className="fa-solid fa-mobile-screen-button"></i> Nequi
                </button>
                <button 
                  type="button" 
                  className={`payment-tab-btn ${paymentMethod === 'bancolombia' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('bancolombia')}
                >
                  <i className="fa-solid fa-building-columns"></i> Bancolombia
                </button>
              </div>

              {/* OPCIÓN: TARJETA DE CRÉDITO INTERACTIVA */}
              {paymentMethod === 'tarjeta' && (
                <div>
                  <div className="credit-card-preview">
                    <div className="card-top">
                      <div className="card-chip"></div>
                      <div className="card-brand-logo">{getCardBrand().name}</div>
                    </div>
                    <div className="card-number-display">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div className="card-bottom">
                      <div>
                        <div style={{ opacity: 0.7, fontSize: '0.65rem' }}>TITULAR</div>
                        <div className="card-holder-name">{cardHolder || 'NOMBRE Y APELLIDO'}</div>
                      </div>
                      <div>
                        <div style={{ opacity: 0.7, fontSize: '0.65rem' }}>VENCE</div>
                        <div className="card-expiry-val">{cardExpiry || 'MM/AA'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="card-inputs-wrapper">
                    <div className="form-group">
                      <label>Número de Tarjeta</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="1234 5678 9012 3456" 
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        maxLength="19"
                      />
                    </div>
                    <div className="form-group">
                      <label>Nombre del Titular (como aparece en la tarjeta)</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Ej. TOMÁS BURITICÁ" 
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Vencimiento (MM/AA)</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="MM/AA" 
                          value={cardExpiry}
                          onChange={handleExpiryChange}
                          maxLength="5"
                        />
                      </div>
                      <div className="form-group">
                        <label>Código de Seguridad (CVV)</label>
                        <input 
                          type="password" 
                          className="form-input" 
                          placeholder="123" 
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                          maxLength="4"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* OPCIÓN: EFECTIVO */}
              {paymentMethod === 'efectivo' && (
                <div className="cash-payment-box">
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                    <i className="fa-solid fa-hand-holding-dollar" style={{ fontSize: '1.5rem', color: '#d4b455' }}></i>
                    <strong>Pagas en efectivo al momento de recibir tu pedido.</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
                    Nuestro domiciliario llevará tu pedido congelado directamente a tu puerta.
                  </p>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>¿Con cuánto vas a pagar? (Opcional, para llevarte el cambio exacto)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      placeholder="Ej. 50000"
                      value={cashChangeFor}
                      onChange={(e) => setCashChangeFor(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* OPCIÓN: NEQUI */}
              {paymentMethod === 'nequi' && (
                <div className="cash-payment-box" style={{ borderColor: '#6c2d82', background: '#faf5fc' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                    <i className="fa-solid fa-mobile-screen-button" style={{ fontSize: '1.5rem', color: '#6c2d82' }}></i>
                    <strong>Transfiere por Nequi al: 300 123 4567</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                    A nombre de: <strong>PapiMarket Alimentos SAS</strong>. Al confirmar el pedido, puedes enviarnos el comprobante por WhatsApp.
                  </p>
                </div>
              )}

              {/* OPCIÓN: BANCOLOMBIA */}
              {paymentMethod === 'bancolombia' && (
                <div className="cash-payment-box" style={{ borderColor: '#fdc600', background: '#fefdf5' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                    <i className="fa-solid fa-building-columns" style={{ fontSize: '1.5rem', color: '#d49b00' }}></i>
                    <strong>Cuenta de Ahorros Bancolombia: #123-456789-01</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                    A nombre de: <strong>PapiMarket Paisa</strong>. Guarda tu comprobante para verificarlo al momento de la entrega.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="cart-right-col">
            <div className="summary-card">
              <h3>RESUMEN DE COMPRA</h3>
              <div className="promo-box">
                <label htmlFor="promo-code-input">Cupón de descuento</label>
                <div className="promo-input-group">
                  <input 
                    type="text" 
                    id="promo-code-input" 
                    className="form-input" 
                    placeholder="Ej. TYA" 
                    value={promoInputCode}
                    onChange={(e) => setPromoInputCode(e.target.value)}
                  />
                  <button className="btn btn-outline-sm" onClick={applyPromoCode}>Aplicar</button>
                </div>
                {isPromoUsed && <div className="promo-status-msg" style={{ color: 'var(--color-secondary)' }}>El código TYA ya fue utilizado.</div>}
                {appliedPromo && <div className="promo-status-msg text-success">¡Código TYA aplicado! 20% OFF en tu orden.</div>}
              </div>

              <div className="summary-line">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString('es-CO')}</span>
              </div>
              <div className="summary-line text-success">
                <span>Descuento</span>
                <span>-${discount.toLocaleString('es-CO')}</span>
              </div>
              <hr className="summary-hr" />
              <div className="summary-line total-line">
                <strong>Total a Pagar</strong>
                <strong>${total.toLocaleString('es-CO')}</strong>
              </div>

              <button 
                className="btn btn-primary btn-block" 
                style={{ marginTop: '16px' }}
                onClick={handleCheckout}
                disabled={cart.length === 0}
              >
                <i className="fa-solid fa-lock"></i> Pagar y Confirmar Pedido
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
