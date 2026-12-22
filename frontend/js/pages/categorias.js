import { apiRequest } from '../lib/api.js';

const form = document.getElementById('form-categoria');
const message = document.getElementById('mensaje-categoria');
const tableBody = document.querySelector('#tabla-categorias tbody');

function showMessage(text, error = false) {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle('is-error', error);
  message.classList.toggle('is-success', !error && Boolean(text));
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

function renderCategories(categories) {
  if (!tableBody) return;
  tableBody.replaceChildren();

  if (!Array.isArray(categories) || categories.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 3;
    cell.className = 'empty-state';
    cell.textContent = 'No hay categorías registradas.';
    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  categories.forEach((category) => {
    const row = document.createElement('tr');
    row.dataset.id = String(category.id_categoria);

    const idCell = document.createElement('td');
    idCell.textContent = String(category.id_categoria ?? '');

    const nameCell = document.createElement('td');
    nameCell.contentEditable = 'true';
    nameCell.dataset.field = 'nombre';
    nameCell.setAttribute('aria-label', 'Nombre de categoría');
    nameCell.textContent = String(category.nombre ?? '');

    row.append(idCell, nameCell, createActions());
    tableBody.appendChild(row);
  });
}

async function cargarCategorias() {
  try {
    const categories = await apiRequest('/categorias');
    renderCategories(categories);
  } catch (error) {
    console.error('Error al cargar categorías:', error);
    renderCategories([]);
    showMessage(error.message || 'No se pudieron cargar las categorías.', true);
  }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const nombre = String(formData.get('nombre') || '').trim();
  if (!nombre) {
    showMessage('Ingresa el nombre de la categoría.', true);
    return;
  }

  try {
    const result = await apiRequest('/categorias', {
      method: 'POST',
      body: { nombre },
    });
    if (result?.exito === false) {
      showMessage(result.mensaje || 'No se pudo crear la categoría.', true);
      return;
    }
    showMessage(result?.mensaje || 'Categoría creada correctamente.');
    form.reset();
    await cargarCategorias();
  } catch (error) {
    showMessage(error.message || 'No se pudo crear la categoría.', true);
  }
});

tableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const row = button.closest('tr');
  const id = Number(row?.dataset.id);
  if (!row || !Number.isFinite(id)) return;

  if (button.dataset.action === 'delete') {
    if (!window.confirm('¿Deseas eliminar esta categoría?')) return;
    try {
      const result = await apiRequest(`/categorias/${id}`, { method: 'DELETE' });
      alert(result?.mensaje || 'Categoría eliminada.');
      await cargarCategorias();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar la categoría.');
    }
    return;
  }

  if (button.dataset.action === 'save') {
    const nuevoNombre = row.querySelector('[data-field="nombre"]')?.textContent.trim() || '';
    if (!nuevoNombre) {
      alert('El nombre de la categoría no puede estar vacío.');
      return;
    }
    try {
      const result = await apiRequest(`/categorias/${id}`, {
        method: 'PUT',
        body: { nombre: nuevoNombre },
      });
      alert(result?.mensaje || 'Categoría actualizada.');
      await cargarCategorias();
    } catch (error) {
      alert(error.message || 'No se pudo actualizar la categoría.');
    }
  }
});

cargarCategorias();
