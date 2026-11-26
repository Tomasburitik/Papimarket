import React, { useState } from 'react';

export default function AuthModal({ isOpen, onClose, onLogin, onRegister }) {
  const [activeTab, setActiveTab] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('buyer');
  const [regPassword, setRegPassword] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await onLogin(loginEmail, loginPassword);
    setSubmitting(false);
    if (success) onClose();
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await onRegister(regName, regEmail, regRole, regPassword);
    setSubmitting(false);
    if (success) onClose();
  };

  return (
    <div className="modal-backdrop active" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <div className="auth-tabs">
          <button className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')}>
            Iniciar Sesión
          </button>
          <button className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`} onClick={() => setActiveTab('register')}>
            Crear Cuenta
          </button>
        </div>

        {activeTab === 'login' ? (
          <form className="auth-form active" onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input 
                type="email" 
                className="form-input" 
                required 
                placeholder="tu@email.com" 
                value={loginEmail} 
                onChange={(e) => setLoginEmail(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input 
                type="password" 
                className="form-input" 
                required 
                placeholder="••••••••" 
                value={loginPassword} 
                onChange={(e) => setLoginPassword(e.target.value)} 
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Ingresando...' : 'Ingresar'}
            </button>

            <div style={{ marginTop: '16px', padding: '10px', background: '#f8f9fa', borderRadius: '6px', fontSize: '0.8rem', color: '#666' }}>
              <strong>Credenciales de prueba:</strong><br />
              Admin: <code>admin@papimarket.com</code> / <code>admin123</code><br />
              Cliente: <code>cliente@papimarket.com</code> / <code>123456</code>
            </div>
          </form>
        ) : (
          <form className="auth-form active" onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label>Nombre Completo</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                placeholder="Ej. Juan Pérez"
                value={regName} 
                onChange={(e) => setRegName(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input 
                type="email" 
                className="form-input" 
                required 
                placeholder="correo@ejemplo.com"
                value={regEmail} 
                onChange={(e) => setRegEmail(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Tipo de Cuenta</label>
              <select className="form-input" value={regRole} onChange={(e) => setRegRole(e.target.value)}>
                <option value="buyer">Comprador (Cliente)</option>
                <option value="admin">Administrador (Vendedor)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input 
                type="password" 
                className="form-input" 
                required 
                placeholder="Mínimo 6 caracteres"
                value={regPassword} 
                onChange={(e) => setRegPassword(e.target.value)} 
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Creando cuenta...' : 'Registrarse'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
