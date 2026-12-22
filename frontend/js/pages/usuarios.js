import { apiRequest } from '../lib/api.js';
import { normalizeRole } from '../lib/session.js';

const form = document.getElementById('form-usuario');
const message = document.getElementById('mensaje-usuario');
const tableBody = document.querySelector('#tabla-usuarios tbody');
const ROLE_OPTIONS = ['Administrador', 'Empleado', 'Ventas', 'Proveedor', 'Cliente'];

function showMessage(text, error = false) {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle('is-error', error);
  message.classList.toggle('is-success', !error && Boolean(text));
}

function createRoleSelect(value) {
  const select = document.createElement('select');
  select.dataset.field = 'tipo_usuario';
  select.setAttribute('aria-label', 'Tipo de usuario');
  const selectedRole = normalizeRole(value);

  ROLE_OPTIONS.forEach((role) => {
    const option = document.createElement('option');
    option.value = role;
    option.textContent = role;
    option.selected = role === selectedRole;
    select.appendChild(option);
  });
  return select;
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

function renderUsers(users) {
  if (!tableBody) return;
  tableBody.replaceChildren();

  if (!Array.isArray(users) || users.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 8;
    cell.className = 'empty-state';
    cell.textContent = 'No hay usuarios registrados.';
    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  users.forEach((user) => {
    const row = document.createElement('tr');
    row.dataset.id = String(user.id_usuario);

    const idCell = document.createElement('td');
    idCell.textContent = String(user.id_usuario ?? '');
    row.appendChild(idCell);

    ['nombre', 'apellido', 'correo', 'telefono', 'direccion'].forEach((field) => {
      const cell = document.createElement('td');
      cell.contentEditable = 'true';
      cell.dataset.field = field;
      cell.setAttribute('aria-label', field);
      cell.textContent = String(user[field] ?? '');
      row.appendChild(cell);
    });

    const roleCell = document.createElement('td');
    roleCell.appendChild(createRoleSelect(user.tipo_usuario));
    row.appendChild(roleCell);

    row.appendChild(createActions());
    tableBody.appendChild(row);
  });
}

async function cargarUsuarios() {
  try {
    const users = await apiRequest('/usuarios');
    renderUsers(users);
  } catch (error) {
    console.error('Error al cargar usuarios:', error);
    renderUsers([]);
    showMessage(error.message || 'No se pudieron cargar los usuarios.', true);
  }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const payload = {
    nombre: String(formData.get('nombre') || '').trim(),
    apellido: String(formData.get('apellido') || '').trim(),
    correo: String(formData.get('correo') || '').trim(),
    telefono: String(formData.get('telefono') || '').trim(),
    direccion: String(formData.get('direccion') || '').trim(),
    tipo_usuario: normalizeRole(formData.get('tipo_usuario')),
    password: String(formData.get('password') || ''),
  };

  if (Object.values(payload).some((value) => !value)) {
    showMessage('Completa todos los campos.', true);
    return;
  }

  try {
    const result = await apiRequest('/usuarios', { method: 'POST', body: payload });
    if (result?.exito === false) {
      showMessage(result.mensaje || 'No se pudo registrar el usuario.', true);
      return;
    }
    showMessage(result?.mensaje || 'Usuario registrado correctamente.');
    form.reset();
    await cargarUsuarios();
  } catch (error) {
    showMessage(error.message || 'No se pudo registrar el usuario.', true);
  }
});

tableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const row = button.closest('tr');
  const id = Number(row?.dataset.id);
  if (!row || !Number.isFinite(id)) return;

  if (button.dataset.action === 'delete') {
    if (!window.confirm('¿Deseas eliminar este usuario?')) return;
    try {
      const result = await apiRequest(`/usuarios/${id}`, { method: 'DELETE' });
      alert(result?.mensaje || 'Usuario eliminado.');
      await cargarUsuarios();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el usuario.');
    }
    return;
  }

  if (button.dataset.action === 'save') {
    const read = (field) =>
      row.querySelector(`[data-field="${field}"]`)?.textContent.trim() ?? '';
    const roleSelect = row.querySelector('select[data-field="tipo_usuario"]');
    const payload = {
      nombre: read('nombre'),
      apellido: read('apellido'),
      correo: read('correo'),
      telefono: read('telefono'),
      direccion: read('direccion'),
      tipo_usuario: normalizeRole(roleSelect?.value),
    };
    if (Object.values(payload).some((value) => !value)) {
      alert('Completa todos los campos de la fila.');
      return;
    }
    try {
      const result = await apiRequest(`/usuarios/${id}`, {
        method: 'PUT',
        body: payload,
      });
      alert(result?.mensaje || 'Usuario actualizado.');
      await cargarUsuarios();
    } catch (error) {
      alert(error.message || 'No se pudo actualizar el usuario.');
    }
  }
});

cargarUsuarios();
