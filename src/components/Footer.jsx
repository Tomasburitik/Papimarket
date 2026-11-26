import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        <div className="footer-col brand-col">
          <h3 className="footer-logo">PAPIMARKET</h3>
          <p>Alimentos congelados artesanales de Medellín, Antioquia. Sabor auténtico tradicional.</p>
        </div>
        <div className="footer-col">
          <h4>Tienda</h4>
          <ul>
            <li><Link to="/catalogo">Productos</Link></li>
            <li><Link to="/mis-pedidos">Mis Pedidos</Link></li>
            <li><Link to="/carrito">Ver Carrito</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Conócenos</h4>
          <ul>
            <li><Link to="/historia">Nuestra historia</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Atención al Cliente</h4>
          <ul>
            <li>
              <a href="https://wa.me/573001234567" target="_blank" rel="noopener noreferrer">
                <i className="fa-brands fa-whatsapp"></i> WhatsApp +57 300 123 4567
              </a>
            </li>
            <li>
              <a href="mailto:contacto@papimarket.com">
                <i className="fa-solid fa-envelope"></i> contacto@papimarket.com
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
