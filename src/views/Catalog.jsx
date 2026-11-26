import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function Catalog({ 
  products, 
  addToCart, 
  searchTerm, 
  setSearchTerm, 
  selectedCategories, 
  setSelectedCategories,
  onCopyPromo
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const catParam = searchParams.get('cat');
    if (catParam) {
      setSelectedCategories([catParam]);
    }
  }, [searchParams, setSelectedCategories]);

  const handleCheckboxChange = (catName) => {
    if (selectedCategories.includes(catName)) {
      setSelectedCategories(selectedCategories.filter(c => c !== catName));
    } else {
      setSelectedCategories([...selectedCategories, catName]);
    }
  };

  const filtered = products.filter(p => {
    const matchesCat = selectedCategories.length === 0 || selectedCategories.includes(p.category);
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="page-view active">
      <div className="container section-padding">
        <div className="promo-discount-card">
          <div className="promo-text">
            <h2>20% DE DESCUENTO</h2>
            <p>Usa el código <strong>TYA</strong> en tu primera compra.</p>
          </div>
          <button 
            className="btn btn-primary" 
            onClick={() => {
              onCopyPromo('TYA');
              navigate('/carrito');
            }}
          >
            Usar código TYA
          </button>
        </div>

        <div className="catalog-layout">
          <aside className="catalog-filters">
            <h3>FILTROS</h3>
            <div className="filter-group">
              <label className="filter-title">Categorías</label>
              {['Fritos', 'Harinas', 'Combos'].map(cat => (
                <label className="checkbox-label" key={cat}>
                  <input 
                    type="checkbox" 
                    value={cat}
                    checked={selectedCategories.includes(cat)}
                    onChange={() => handleCheckboxChange(cat)}
                  /> {cat}
                </label>
              ))}
            </div>
            {selectedCategories.length > 0 && (
              <button 
                className="btn-outline-sm" 
                style={{ marginTop: '10px', width: '100%' }}
                onClick={() => setSelectedCategories([])}
              >
                Limpiar filtros
              </button>
            )}
          </aside>

          <section className="catalog-main">
            <div className="catalog-top-bar">
              <h2 className="section-title text-left">CATÁLOGO DE PRODUCTOS</h2>
              <div className="search-box">
                <input 
                  type="text" 
                  placeholder="Buscar productos..." 
                  className="form-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="products-grid">
              {filtered.length === 0 ? (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px 0' }}>
                  <i className="fa-solid fa-magnifying-glass" style={{ fontSize: '2rem', color: '#ccc', marginBottom: '10px', display: 'block' }}></i>
                  <p>No se encontraron productos con los criterios seleccionados.</p>
                </div>
              ) : (
                filtered.map(prod => (
                  <article className="product-card" key={prod.id}>
                    <img 
                      src={prod.image} 
                      alt={prod.name} 
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/producto/${prod.id}`)} 
                    />
                    <div className="product-card-body">
                      <span className="product-cat-tag">{prod.category}</span>
                      <h3 
                        className="product-title" 
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/producto/${prod.id}`)}
                      >
                        {prod.name}
                      </h3>
                      <span className="product-stock-tag">Disponible: {prod.stock} un.</span>
                      <div className="product-price">${Number(prod.price).toLocaleString('es-CO')}</div>
                      <button 
                        className={`btn ${prod.stock > 0 ? 'btn-primary' : 'btn-secondary'}`}
                        disabled={prod.stock === 0}
                        onClick={() => addToCart(prod.id)}>
                        {prod.stock > 0 ? 'Agregar al carrito' : 'Agotado'}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
