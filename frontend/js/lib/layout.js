import { escapeHtml } from './format.js';
import { normalizeRole } from './session.js';

const ICONS = {
  key: '<path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>',
  grid: '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>',
  users:
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>',
  orders:
    '<circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>',
  providers:
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><polyline points="16 11 18 13 22 9"></polyline>',
  list: '<line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line>',
  edit: '<path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line>',
  search:
    '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>',
};

const NAVIGATION = {
  Administrador: [
    { key: 'dashboard', href: 'admin.html', label: 'Dashboard', icon: 'grid' },
    { key: 'inventario', href: 'Alta-productos.html', label: 'Inventario', icon: 'box' },
    { key: 'usuarios', href: 'gestionar_usuarios.html', label: 'Usuarios', icon: 'users' },
    { key: 'pedidos', href: 'historial_admin.html', label: 'Pedidos', icon: 'orders' },
    { key: 'proveedores', href: 'proveedores.html', label: 'Proveedores', icon: 'providers' },
    { key: 'categorias', href: 'categorias.html', label: 'Categorías', icon: 'list' },
  ],
  Empleado: [
    { key: 'editar-productos', href: 'editar_prod.html', label: 'Editar Productos', icon: 'edit' },
    { key: 'pedidos', href: 'historial_admin.html', label: 'Pedidos', icon: 'orders' },
  ],
  Proveedor: [
    { key: 'producto', href: 'Alta-productos.html', label: 'Gestionar producto', icon: 'box' },
    { key: 'pedidos', href: 'historial.html', label: 'Historial de pedidos', icon: 'orders' },
  ],
  Ventas: [
    { key: 'productos', href: 'stock.html', label: 'Consultar productos', icon: 'box' },
    { key: 'pedidos', href: 'historial_admin.html', label: 'Pedidos', icon: 'orders' },
  ],
  Cliente: [],
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;
}

export function navigationForRole(role) {
  return NAVIGATION[normalizeRole(role)] ?? [];
}

function headerLink(key, href, label, active, extraClass = '') {
  const classes = [extraClass, active === key ? 'is-active' : ''].filter(Boolean).join(' ');
  const classAttribute = classes ? ` class="${classes}"` : '';
  const currentAttribute = active === key ? ' aria-current="page"' : '';
  return `<a href="${href}"${classAttribute}${currentAttribute}>${label}</a>`;
}

export function renderHeader({ search = false, active = '' } = {}) {
  const searchMarkup = search
    ? `<li class="nav-search"><form class="search" id="search-form" role="search">
        <input type="text" id="buscar-input" name="q" placeholder="Buscar producto..." aria-label="Buscar producto">
        <button type="submit" aria-label="Buscar">${icon('search')}</button>
      </form></li>`
    : '';

  return `<div class="promo">Usa el código TECVI para 10% de descuento</div>
  <nav class="navbar" aria-label="Navegación de tienda">
    <a class="logo" href="index.html">${icon('key')}Cerrajería <strong>ALBA</strong></a>
    <ul class="nav-links">
      ${headerLink('index', 'index.html', 'Inicio', active)}
      ${headerLink('carrito', 'carrito.html', 'Carrito', active)}
      ${headerLink('historial', 'historial.html', 'Mis Pedidos', active, 'btn-ver-pedidos')}
      ${headerLink('login', 'login.html', 'Acceso CRM', active)}
      ${searchMarkup}
    </ul>
  </nav>`;
}

export function renderFooter({ full = false } = {}) {
  if (!full) {
    return `<div class="footer-simple-content">
      <p>&copy; 2025 Cerrajería ALBA</p>
      <nav class="footer-nav" aria-label="Enlaces del pie de página">
        <a href="index.html">Inicio</a>
        <a href="index.html#categorias">Catálogo</a>
      </nav>
    </div>`;
  }

  return `<div class="footer-column">
      <h4>Tienda de seguridad</h4>
    </div>
    <div class="footer-column">
      <ul>
        <li>Security</li>
        <li>Keys</li>
        <li>Instagram</li>
        <li>LinkedIn</li>
      </ul>
    </div>
    <div class="footer-column">
      <ul>
        <li>Support</li>
        <li>Partner with us</li>
        <li>List your products</li>
        <li>Join our team</li>
      </ul>
    </div>
    <div class="footer-column">
      <ul>
        <li>Read our tips</li>
        <li>Buy tools</li>
        <li>Products available</li>
        <li>Save on first purchase</li>
      </ul>
    </div>`;
}

export function renderSidebar(role, active = '') {
  const normalizedRole = normalizeRole(role);
  const title = normalizedRole === 'Administrador' ? 'Admin ALBA' : `${normalizedRole} ALBA`;
  const items = navigationForRole(normalizedRole);
  const links = items
    .map((item) => {
      const isActive = item.key === active;
      const classAttribute = isActive ? ' class="active"' : '';
      const currentAttribute = isActive ? ' aria-current="page"' : '';
      return `<a href="${item.href}"${classAttribute}${currentAttribute}>${icon(item.icon)}${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const footerLabel = normalizedRole === 'Administrador' ? 'Salir al portal' : 'Ir a la tienda';

  return `<div class="sidebar-header">${icon('key')}<h2>${escapeHtml(title)}</h2></div>
  <nav class="sidebar-nav" aria-label="Navegación principal">${links}</nav>
  <div class="sidebar-footer"><a href="index.html">${icon('logout')}${footerLabel}</a></div>`;
}
