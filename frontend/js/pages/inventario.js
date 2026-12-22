import { apiRequest } from '../lib/api.js';

const form = document.getElementById('form-producto');
const message = document.getElementById('mensaje');
const tableBody = document.querySelector('#tabla-productos tbody');

function showMessage(text, error = false) {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle('is-error', error);
  message.classList.toggle('is-success', !error && Boolean(text));
}

function createCell(value, field = '') {
  const cell = document.createElement('td');
  cell.textContent = String(value ?? '');
  if (field) {
    cell.contentEditable = 'true';
    cell.dataset.field = field;
    cell.setAttribute('aria-label', field.replaceAll('_', ' '));
  }
  return cell;
}

function createActions() {
  const cell = document.createElement('td');
  cell.className = 'table-actions';

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'btn-action save';
  saveButton.dataset.action = 'save';
  saveButton.textContent = 'Guardar';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'btn-action delete';
  deleteButton.dataset.action = 'delete';
  deleteButton.textContent = 'Eliminar';

  cell.append(saveButton, deleteButton);
  return cell;
}

function renderProducts(products) {
  if (!tableBody) return;
  tableBody.replaceChildren();

  if (!Array.isArray(products) || products.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 8;
    cell.className = 'empty-state';
    cell.textContent = 'No hay productos registrados.';
    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  products.forEach((product) => {
    const row = document.createElement('tr');
    row.dataset.id = String(product.id_producto);
    row.appendChild(createCell(product.id_producto));
    ['nombre', 'descripcion', 'precio', 'cantidad_stock', 'id_categoria', 'id_proveedor'].forEach(
      (field) => row.appendChild(createCell(product[field], field)),
    );
    row.appendChild(createActions());
    tableBody.appendChild(row);
  });
}

async function cargarProductos() {
  try {
    const products = await apiRequest('/productos');
    renderProducts(products);
  } catch (error) {
    console.error('Error al cargar productos:', error);
    renderProducts([]);
    showMessage(error.message || 'No se pudieron cargar los productos.', true);
  }
}

function isValidPayload(payload) {
  return (
    payload.nombre &&
    payload.descripcion &&
    Number.isFinite(payload.precio) &&
    payload.precio >= 0 &&
    Number.isInteger(payload.cantidad_stock) &&
    payload.cantidad_stock >= 0 &&
    Number.isInteger(payload.id_categoria) &&
    payload.id_categoria > 0 &&
    Number.isInteger(payload.id_proveedor) &&
    payload.id_proveedor > 0
  );
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const payload = {
    nombre: String(formData.get('nombre') || '').trim(),
    descripcion: String(formData.get('descripcion') || '').trim(),
    precio: Number(formData.get('precio')),
    cantidad_stock: Number(formData.get('cantidad_stock')),
    id_categoria: Number(formData.get('id_categoria')),
    id_proveedor: Number(formData.get('id_proveedor')),
  };

  if (!isValidPayload(payload)) {
    showMessage('Completa todos los campos con valores válidos.', true);
    return;
  }

  try {
    const result = await apiRequest('/productos', { method: 'POST', body: payload });
    if (result?.exito === false) {
      showMessage(result.mensaje || 'No se pudo guardar el producto.', true);
      return;
    }
    showMessage(result?.mensaje || 'Producto guardado correctamente.');
    form.reset();
    await cargarProductos();
  } catch (error) {
    showMessage(error.message || 'No se pudo guardar el producto.', true);
  }
});

tableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const row = button.closest('tr');
  const id = Number(row?.dataset.id);
  if (!row || !Number.isFinite(id)) return;

  if (button.dataset.action === 'delete') {
    if (!window.confirm('¿Eliminar este producto?')) return;
    try {
      const result = await apiRequest(`/productos/${id}`, { method: 'DELETE' });
      alert(result?.mensaje || 'Producto eliminado.');
      await cargarProductos();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el producto.');
    }
    return;
  }

  if (button.dataset.action === 'save') {
    const read = (field) =>
      row.querySelector(`[data-field="${field}"]`)?.textContent.trim() ?? '';
    const payload = {
      nombre: read('nombre'),
      descripcion: read('descripcion'),
      precio: Number(read('precio')),
      cantidad_stock: Number(read('cantidad_stock')),
      id_categoria: Number(read('id_categoria')),
      id_proveedor: Number(read('id_proveedor')),
    };

    if (!isValidPayload(payload)) {
      alert('Revisa los valores de la fila antes de guardar.');
      return;
    }

    try {
      const result = await apiRequest(`/productos/${id}`, {
        method: 'PUT',
        body: payload,
      });
      alert(result?.mensaje || 'Producto actualizado.');
      await cargarProductos();
    } catch (error) {
      alert(error.message || 'No se pudo actualizar el producto.');
    }
  }
});

cargarProductos();
