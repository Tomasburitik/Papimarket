# 🥟 PapiMarket - E-Commerce Gastronómico Full-Stack

Aplicación web completa de comercio electrónico para la venta, distribución y gestión de alimentos tradicionales colombianos congelados y artesanales (empanadas de iglesia, palitos de queso, arepas rellenas, panes brioche, etc.).

El proyecto cuenta con una arquitectura desacoplada: frontend desarrollado en **React 19** empaquetado con **Vite**, y un backend RESTful con base de datos relacional **SQLite** persistente.

---

## 🏗️ Arquitectura Modular de Componentes

El proyecto sigue una estructura limpia y desacoplada bajo buenas prácticas de ingeniería de software:

```text
papimarket/
├── public/                     # Assets estáticos y multimedia
│   └── imagenes/               # Fotografías de productos gastronómicos
├── server/                     # Capa de Backend y Persistencia
│   ├── db.js                   # Configuración, DDL y Seeding de SQLite
│   ├── index.js                # API RESTful (Endpoints de Productos, Usuarios y Pedidos)
│   ├── view_db.js              # Script CLI para inspección visual de tablas
│   └── papimarket.sqlite       # Archivo físico de la Base de Datos relacional
├── src/                        # Capa de Frontend (SPA React)
│   ├── components/             # Componentes modulares y reutilizables
│   │   ├── AuthModal.jsx       # Modal interactivo de Login y Registro
│   │   ├── ConfirmModal.jsx    # Modal accesible de confirmación de acciones críticas
│   │   ├── Header.jsx          # Navegación responsive con enlaces SPA y badges
│   │   └── Footer.jsx          # Pie de página y enlaces institucionales
│   ├── context/                # Estado global y proveedores
│   │   └── ToastContext.jsx    # Sistema de notificaciones no bloqueantes
│   ├── services/               # Abstracción de red
│   │   └── api.js              # Cliente de consumo de la API REST
│   ├── views/                  # Vistas enrutadas con React Router
│   │   ├── Landing.jsx         # Página de inicio, hero promocional y destacados
│   │   ├── Catalog.jsx         # Catálogo con filtros por categoría y buscador
│   │   ├── Detail.jsx          # Ficha técnica, modo de preparación y stock
│   │   ├── Cart.jsx            # Carrito con simulación de tarjeta interactiva y efectivo
│   │   ├── MyOrders.jsx        # Seguimiento en vivo por etapas para clientes
│   │   ├── Admin.jsx           # Panel de vendedor: CRUD de inventario y pedidos
│   │   └── Historia.jsx        # Identidad y valores de marca
│   ├── data.js                 # Datos semilla iniciales de contingencia
│   ├── styles.css              # Sistema de diseño, variables CSS y animaciones
│   ├── App.jsx                 # Enrutador principal y controlador de vistas
│   └── main.jsx                # Punto de entrada de la aplicación
├── iniciar.bat                 # Script de arranque en un solo clic para Windows
├── start.js                    # Orquestador concurrente de procesos en Node.js
├── vite.config.js              # Configuración de empaquetado y proxy inverso /api
└── package.json                # Dependencias y scripts del proyecto
```

---

## ⚙️ Requisitos Previos

* **Node.js**: Versión 20.x, 22.x o 26.x (Descargar desde [nodejs.org](https://nodejs.org/)).
* **npm**: Incluido automáticamente con Node.js.

---

## 🚀 Instalación y Ejecución Local

### Paso 1: Clonar o descargar el repositorio
```bash
git clone https://github.com/tu-usuario/papimarket.git
cd papimarket
```

### Paso 2: Instalar dependencias
Instala todas las librerías del frontend y backend en un solo comando:
```bash
npm install
```

### Paso 3: Configuración de la Base de Datos
> **No requiere configuración manual:** La base de datos SQLite se inicializa y autosemilla automáticamente en el primer arranque (`server/papimarket.sqlite`), creando las tablas relacionales (`products`, `users`, `orders`, `order_items`) y cargando el inventario inicial y usuarios de prueba.

### Paso 4: Iniciar la aplicación
Ejecuta el entorno de desarrollo concurrente:
```bash
npm run dev
```

La aplicación estará disponible inmediatamente en:
* **Frontend (Vite):** `http://localhost:5173` *(se abre automáticamente)*
* **Backend API (Express):** `http://localhost:3001`

---

## ⚡ Ejecución Rápida en Windows (1 Clic)

Si estás en Windows, puedes simplemente hacer doble clic en:
```text
iniciar.bat
```
Este script detecta tu entorno Node.js, instala dependencias si es la primera vez y levanta ambos servidores automáticamente.

---

## 📦 Scripts Disponibles en `package.json`

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia tanto el backend Express como el frontend Vite concurrentemente con apertura de navegador |
| `npm run build` | Compila el bundle de producción optimizado del frontend en la carpeta `dist/` |
| `npm run db:view` | Imprime en consola el contenido actual de todas las tablas de la base de datos SQLite |
| `npm run server` | Inicia únicamente el servidor backend con SQLite en el puerto 3001 |
| `npm run client` | Inicia únicamente el servidor de desarrollo de Vite |

---

## 🔑 Cuentas de Prueba Preconfiguradas

| Rol | Correo | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Administrador / Vendedor** | `admin@papimarket.com` | `admin123` | Control de inventario (Crear, Editar, Eliminar productos) y cambio de estados de pedidos en tiempo real |
| **Comprador** | `cliente@papimarket.com` | `123456` | Comprar productos, cupón `TYA`, tarjeta interactiva y seguimiento en "Mis Pedidos" |

*(También puedes crear usuarios nuevos directamente desde el botón **"Ingresar"** en la barra superior).*

---

## 🛠️ Tecnologías Empleadas

* **Frontend:** React 19, React Router Dom v7, Vite 8, CSS3 Moderno, FontAwesome.
* **Backend:** Node.js, Express 4, CORS.
* **Base de Datos:** SQLite Relacional nativo (`node:sqlite`).
* **Seguridad & UX:** Transacciones atómicas SQL, PCI-DSS compliance simulado para tarjetas, sistema de Toasts y modales accesibles.
