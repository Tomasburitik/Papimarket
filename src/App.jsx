import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';

import Landing from './views/Landing';
import Catalog from './views/Catalog';
import Detail from './views/Detail';
import Cart from './views/Cart';
import MyOrders from './views/MyOrders';
import Historia from './views/Historia';
import Admin from './views/Admin';

import { initialProducts } from './data';
import { api } from './services/api';
import { useToast } from './context/ToastContext';

export default function App() {
  const navigate = useNavigate();
  const toast = useToast();

  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState([]);
  
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [isPromoUsed, setIsPromoUsed] = useState(false);
  const [promoInputCode, setPromoInputCode] = useState('');

  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem('papimarket_user')) || null
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar productos desde SQLite
  const loadProducts = async () => {
    try {
      const data = await api.getProducts();
      if (data && Array.isArray(data) && data.length > 0) {
        setProducts(data);
      }
    } catch (err) {
      console.warn('Error al conectar con la base de datos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const addToCart = (productId) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    if (prod.stock <= 0) {
      toast.error(`"${prod.name}" se encuentra agotado.`);
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.id === productId);
      if (existing) {
        if (existing.quantity + 1 <= prod.stock) {
          toast.success(`Se agregó otra unidad de "${prod.name}" al carrito.`);
          return prev.map(item => item.id === productId ? { ...item, quantity: item.quantity + 1 } : item);
        } else {
          toast.warning(`Solo hay ${prod.stock} unidades disponibles en inventario.`);
          return prev;
        }
      }
      toast.success(`"${prod.name}" agregado al carrito.`);
      return [...prev, { ...prod, quantity: 1 }];
    });
  };

  const addToCartFromDetail = (productId, qty) => {
    const prod = products.find(p => p.id === productId);
    if (!prod || prod.stock <= 0) return;
    const existing = cart.find(item => item.id === productId);
    const totalDesired = (existing ? existing.quantity : 0) + qty;

    if (totalDesired > prod.stock) {
      toast.warning(`Stock máximo disponible: ${prod.stock} unidades.`);
      return;
    }

    setCart(prev => {
      if (existing) {
        return prev.map(item => item.id === productId ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { ...prod, quantity: qty }];
    });

    toast.success(`Se agregaron ${qty} unidades de "${prod.name}" al carrito.`);
    navigate('/carrito');
  };

  const updateCartQty = (productId, newQty) => {
    const prod = products.find(p => p.id === productId);
    const parsedQty = parseInt(newQty) || 1;
    if (prod) {
      let finalQty = parsedQty > prod.stock ? prod.stock : Math.max(1, parsedQty);
      if (parsedQty > prod.stock) {
        toast.warning(`Solo disponemos de ${prod.stock} unidades de este producto.`);
      }
      setCart(cart.map(i => i.id === productId ? { ...i, quantity: finalQty } : i));
    }
  };

  const removeFromCart = (productId) => {
    const prod = cart.find(i => i.id === productId);
    setCart(cart.filter(item => item.id !== productId));
    if (prod) toast.info(`Se quitó "${prod.name}" del carrito.`);
  };

  const clearCart = () => { 
    setCart([]); 
    setAppliedPromo(null); 
    setPromoInputCode(''); 
    toast.info('El carrito ha sido vaciado.');
  };

  const applyPromoCode = () => {
    if (isPromoUsed) {
      setAppliedPromo(null);
      toast.error('El código TYA ya fue utilizado en este pedido.');
      return;
    }
    if (promoInputCode.trim().toUpperCase() === "TYA") {
      setAppliedPromo({ code: "TYA", rate: 0.20 });
      toast.success('¡Código TYA aplicado! Obtuviste un 20% de descuento.');
    } else {
      setAppliedPromo(null);
      toast.error('El cupón ingresado no es válido o ha expirado.');
    }
  };

  // Procesar compra guardando en SQLite
  const processCheckout = async (address, phone, paymentMethodDetail) => {
    if (cart.length === 0) {
      toast.warning('Tu carrito está vacío.');
      return;
    }

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const discount = appliedPromo ? subtotal * appliedPromo.rate : 0;
    const total = subtotal - discount;

    try {
      const orderPayload = {
        user_email: currentUser?.email || 'cliente_invitado@papimarket.com',
        address,
        phone,
        payment_method: paymentMethodDetail || 'efectivo',
        discount,
        total,
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity }))
      };

      const res = await api.createOrder(orderPayload);

      if (res && res.products) {
        setProducts(res.products);
      } else {
        await loadProducts();
      }

      if (appliedPromo && appliedPromo.code === "TYA") setIsPromoUsed(true);

      toast.success(`¡Pedido #${res.orderId} confirmado con éxito! Registrado en la base de datos.`);
      setCart([]);
      setAppliedPromo(null);
      setPromoInputCode('');

      // Redirigir a "Mis Pedidos" si está logueado o al inicio
      if (currentUser) {
        navigate('/mis-pedidos');
      } else {
        navigate('/');
      }
    } catch (err) {
      toast.error(`Error al procesar el pedido: ${err.message}`);
    }
  };

  // Guardar o actualizar producto en SQLite
  const handleSaveProduct = async (prodData) => {
    try {
      if (prodData.id) {
        await api.updateProduct(prodData.id, prodData);
        toast.success('¡Producto actualizado con éxito en SQLite!');
      } else {
        await api.createProduct(prodData);
        toast.success('¡Nuevo producto creado y almacenado en SQLite!');
      }
      await loadProducts();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  // Eliminar producto de SQLite
  const handleDeleteProduct = async (productId) => {
    try {
      await api.deleteProduct(productId);
      toast.success('Producto eliminado correctamente de la base de datos.');
      await loadProducts();
    } catch (err) {
      toast.error(`Error al eliminar: ${err.message}`);
    }
  };

  // Login con SQLite
  const handleLogin = async (email, password) => {
    try {
      const user = await api.login(email, password);
      localStorage.setItem('papimarket_user', JSON.stringify(user));
      setCurrentUser(user);
      toast.success(`¡Bienvenido de nuevo, ${user.name}!`);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/mis-pedidos');
      }
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  // Registro con SQLite
  const handleRegister = async (name, email, role, password) => {
    try {
      const user = await api.register(name, email, password, role);
      localStorage.setItem('papimarket_user', JSON.stringify(user));
      setCurrentUser(user);
      toast.success(`¡Cuenta creada con éxito! Bienvenido, ${user.name}`);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/mis-pedidos');
      }
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('papimarket_user');
    setCurrentUser(null);
    toast.info('Sesión cerrada correctamente.');
    navigate('/');
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <Header 
        cartCount={cartCount} 
        user={currentUser} 
        onLogout={handleLogout} 
        openAuthModal={() => setAuthModalOpen(true)} 
      />

      <main id="main-content">
        <Routes>
          <Route 
            path="/" 
            element={
              <Landing 
                products={products} 
                addToCart={addToCart} 
              />
            } 
          />

          <Route 
            path="/catalogo" 
            element={
              <Catalog 
                products={products} 
                addToCart={addToCart} 
                searchTerm={searchTerm} 
                setSearchTerm={setSearchTerm} 
                selectedCategories={selectedCategories} 
                setSelectedCategories={setSelectedCategories} 
                onCopyPromo={(code) => setPromoInputCode(code)} 
              />
            } 
          />

          <Route 
            path="/producto/:id" 
            element={
              <Detail 
                products={products} 
                addToCartFromDetail={addToCartFromDetail} 
              />
            } 
          />

          <Route 
            path="/carrito" 
            element={
              <Cart 
                cart={cart} 
                updateCartQty={updateCartQty} 
                removeFromCart={removeFromCart} 
                clearCart={clearCart} 
                appliedPromo={appliedPromo} 
                applyPromoCode={applyPromoCode} 
                isPromoUsed={isPromoUsed} 
                promoInputCode={promoInputCode} 
                setPromoInputCode={setPromoInputCode} 
                processCheckout={processCheckout} 
              />
            } 
          />

          <Route 
            path="/mis-pedidos" 
            element={
              <MyOrders 
                user={currentUser} 
                openAuthModal={() => setAuthModalOpen(true)} 
              />
            } 
          />

          <Route path="/historia" element={<Historia />} />

          <Route 
            path="/admin" 
            element={
              currentUser?.role === 'admin' ? (
                <Admin 
                  products={products} 
                  onSaveProduct={handleSaveProduct} 
                  onDeleteProduct={handleDeleteProduct}
                  onLogout={handleLogout} 
                />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
        onLogin={handleLogin} 
        onRegister={handleRegister} 
      />
    </>
  );
}
