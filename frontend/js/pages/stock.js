import { apiRequest } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';

const tableBody = document.querySelector('#tabla-stock tbody');

function createCell(value) {
  const cell = document.createElement('td');
  cell.textContent = String(value ?? '');
  return cell;
}

function renderRow(values) {
  const row = document.createElement('tr');
  values.forEach((value) => row.appendChild(createCell(value)));
  return row;
}

function renderEmpty(message) {
  if (!tableBody) return;
  tableBody.replaceChildren(renderRow([message]));
  tableBody.firstElementChild.firstElementChild.colSpan = 7;
  tableBody.firstElementChild.firstElementChild.className = 'empty-state';
}

async function cargarStock() {
  if (!tableBody) return;
  try {
    const products = await apiRequest('/productos');
    if (!Array.isArray(products) || products.length === 0) {
      renderEmpty('No hay productos registrados.');
      return;
    }

    tableBody.replaceChildren();
    products.forEach((product) => {
      tableBody.appendChild(
        renderRow([
          product.id_producto,
          product.nombre,
          product.descripcion,
          formatPrice(product.precio),
          product.cantidad_stock,
          product.categoria ?? product.id_categoria ?? '',
          product.proveedor ?? product.id_proveedor ?? '',
        ]),
      );
    });
  } catch (error) {
    console.error('Error al cargar stock:', error);
    renderEmpty('No se pudo cargar el stock de productos.');
  }
}

cargarStock();
