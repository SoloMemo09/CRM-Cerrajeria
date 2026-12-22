import { apiRequest } from '../lib/api.js';
import { addItem, loadCart, saveCart } from '../lib/cart.js';
import { searchProducts } from '../lib/catalog.js';
import { renderProductList } from '../lib/products.js';
import { getStoredUser } from '../lib/session.js';

function showCatalogError(grid, message) {
  if (!grid) return;
  grid.hidden = false;
  renderProductList(grid, [], { emptyMessage: message });
}

async function init() {
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('buscar-input');
  const grid = document.getElementById('productos');
  let todosLosProductos = [];

  try {
    const respuesta = await apiRequest('/productos');
    todosLosProductos = Array.isArray(respuesta) ? respuesta : [];
  } catch (error) {
    console.error('Error al cargar productos:', error);
    showCatalogError(grid, 'No se pudieron cargar los productos.');
    return;
  }

  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!grid) return;
    grid.hidden = false;
    renderProductList(grid, searchProducts(todosLosProductos, searchInput?.value));
  });

  grid?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action="add-to-cart"]');
    if (!button) return;

    const producto = todosLosProductos.find(
      (item) => String(item.id_producto) === button.dataset.productId,
    );
    if (!producto) return;

    saveCart(addItem(loadCart(), producto));
    alert(`${producto.nombre} agregado al carrito`);
  });
}

if (!getStoredUser()) {
  window.location.replace('login.html');
} else {
  init();
}
