import { apiRequest } from '../lib/api.js';

const form = document.getElementById('form-proveedor');
const message = document.getElementById('mensaje');
const tableBody = document.querySelector('#tabla-proveedores tbody');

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

function renderSuppliers(suppliers) {
  if (!tableBody) return;
  tableBody.replaceChildren();

  if (!Array.isArray(suppliers) || suppliers.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'empty-state';
    cell.textContent = 'No hay proveedores registrados.';
    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  suppliers.forEach((supplier) => {
    const row = document.createElement('tr');
    row.dataset.id = String(supplier.id_proveedor);

    const idCell = document.createElement('td');
    idCell.textContent = String(supplier.id_proveedor ?? '');
    row.appendChild(idCell);

    ['nombre', 'correo', 'telefono'].forEach((field) => {
      const cell = document.createElement('td');
      cell.contentEditable = 'true';
      cell.dataset.field = field;
      cell.setAttribute('aria-label', field);
      cell.textContent = String(supplier[field] ?? '');
      row.appendChild(cell);
    });

    row.appendChild(createActions());
    tableBody.appendChild(row);
  });
}

async function cargarProveedores() {
  try {
    const suppliers = await apiRequest('/proveedores');
    renderSuppliers(suppliers);
  } catch (error) {
    console.error('Error al cargar proveedores:', error);
    renderSuppliers([]);
    showMessage(error.message || 'No se pudieron cargar los proveedores.', true);
  }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const payload = {
    nombre: String(formData.get('nombre') || '').trim(),
    correo: String(formData.get('correo') || '').trim(),
    telefono: String(formData.get('telefono') || '').trim(),
  };

  if (!payload.nombre || !payload.correo || !payload.telefono) {
    showMessage('Completa todos los campos.', true);
    return;
  }

  try {
    const result = await apiRequest('/proveedores', { method: 'POST', body: payload });
    if (result?.exito === false) {
      showMessage(result.mensaje || 'No se pudo agregar el proveedor.', true);
      return;
    }
    showMessage(result?.mensaje || 'Proveedor agregado correctamente.');
    form.reset();
    await cargarProveedores();
  } catch (error) {
    showMessage(error.message || 'No se pudo agregar el proveedor.', true);
  }
});

tableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const row = button.closest('tr');
  const id = Number(row?.dataset.id);
  if (!row || !Number.isFinite(id)) return;

  if (button.dataset.action === 'delete') {
    if (!window.confirm('¿Eliminar este proveedor?')) return;
    try {
      const result = await apiRequest(`/proveedores/${id}`, { method: 'DELETE' });
      alert(result?.mensaje || 'Proveedor eliminado.');
      await cargarProveedores();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el proveedor.');
    }
    return;
  }

  if (button.dataset.action === 'save') {
    const read = (field) =>
      row.querySelector(`[data-field="${field}"]`)?.textContent.trim() ?? '';
    const payload = {
      nombre: read('nombre'),
      correo: read('correo'),
      telefono: read('telefono'),
    };
    if (!payload.nombre || !payload.correo || !payload.telefono) {
      alert('Completa todos los campos de la fila.');
      return;
    }
    try {
      const result = await apiRequest(`/proveedores/${id}`, {
        method: 'PUT',
        body: payload,
      });
      alert(result?.mensaje || 'Proveedor actualizado.');
      await cargarProveedores();
    } catch (error) {
      alert(error.message || 'No se pudo actualizar el proveedor.');
    }
  }
});

cargarProveedores();
