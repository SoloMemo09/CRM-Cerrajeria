import { renderFooter, renderHeader, renderSidebar, navigationForRole } from './lib/layout.js';
import { getStoredUser, normalizeRole } from './lib/session.js';

const PAGES = {
  index: () => import('./pages/index.js'),
  categoria: () => import('./pages/categoria.js'),
  carrito: () => import('./pages/carrito.js'),
  login: () => import('./pages/login.js'),
  registro: () => import('./pages/registro.js'),
  inventario: () => import('./pages/inventario.js'),
  categorias: () => import('./pages/categorias.js'),
  usuarios: () => import('./pages/usuarios.js'),
  proveedores: () => import('./pages/proveedores.js'),
  historial: () => import('./pages/historial.js'),
  'historial-admin': () => import('./pages/historial-admin.js'),
  stock: () => import('./pages/stock.js'),
  pago: () => import('./pages/validar-pago.js'),
  confirmacion: () => import('./pages/confirmacion.js'),
};

function mountLayout() {
  const body = document.body;

  const header = document.querySelector('[data-layout="header"]');
  if (header) {
    header.innerHTML = renderHeader({
      search: body.dataset.search === 'true',
      active: body.dataset.nav || '',
    });
  }

  const footer = document.querySelector('[data-layout="footer"]');
  if (footer) {
    const full = footer.dataset.variant === 'full';
    footer.classList.add(full ? 'footer-full' : 'footer-simple');
    footer.innerHTML = renderFooter({ full });
  }

  const sidebar = document.querySelector('[data-layout="sidebar"]');
  if (sidebar) {
    const storedUser = getStoredUser();
    const role = normalizeRole(
      sidebar.dataset.role || storedUser?.tipo_usuario || sidebar.dataset.fallbackRole || 'Administrador',
    );
    let active = sidebar.dataset.active || '';

    if (role === 'Proveedor' && body.dataset.page === 'inventario') active = 'producto';
    if (role === 'Empleado' && body.dataset.page === 'pedidos') active = 'pedidos';

    const nav = navigationForRole(role);
    if (nav.length > 0 && !nav.some((item) => item.key === active)) {
      active = nav[0].key;
    }
    sidebar.innerHTML = renderSidebar(role, active);
  }
}

mountLayout();

const loader = PAGES[document.body.dataset.page];
if (loader) {
  loader().catch((error) => {
    console.error('No se pudo inicializar la pantalla:', error);
  });
}
