import { apiRequest } from '../lib/api.js';
import { addItem, loadCart, saveCart } from '../lib/cart.js';
import { filterProductsByCategory } from '../lib/catalog.js';
import { renderProductList } from '../lib/products.js';

const grid = document.getElementById('productos');
const categoria = document.body.dataset.categoria || '';
let productos = [];

async function cargarProductos() {
  try {
    const todos = await apiRequest('/productos');
    productos = filterProductsByCategory(todos, categoria);
    renderProductList(grid, productos, {
      emptyMessage: 'No hay productos disponibles en esta categoría.',
    });
  } catch (error) {
    console.error('Error al cargar productos:', error);
    renderProductList(grid, [], {
      emptyMessage: 'No se pudieron cargar los productos.',
    });
  }
}

grid?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action="add-to-cart"]');
  if (!button) return;

  const producto = productos.find(
    (item) => String(item.id_producto) === button.dataset.productId,
  );
  if (!producto) return;

  saveCart(addItem(loadCart(), producto));
  alert(`${producto.nombre} agregado al carrito`);
});

cargarProductos();
