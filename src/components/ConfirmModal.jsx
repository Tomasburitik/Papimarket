import React from 'react';

export default function ConfirmModal({ isOpen, title, message, confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onClose, danger = false }) {
  if (!isOpen) return null;

  return (
    <div className="confirm-modal-overlay" onClick={onClose}>
      <div className="confirm-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className={danger ? 'confirm-icon-danger' : 'confirm-icon-info'}>
          <i className={danger ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-question'}></i>
        </div>
        <h3 className="confirm-modal-title">{title}</h3>
        <p className="confirm-modal-desc">{message}</p>
        <div className="confirm-modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {cancelText}
          </button>
          <button 
            type="button" 
            className={`btn ${danger ? 'btn-primary' : 'btn-primary'}`}
            style={danger ? { backgroundColor: 'var(--color-secondary)' } : {}}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
