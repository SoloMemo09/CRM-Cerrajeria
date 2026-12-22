import { apiRequest } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';

const tableBody = document.getElementById('tabla-historial');
const ESTADOS_ENVIO = ['Pendiente', 'Enviado', 'Entregado'];

function createCell(value) {
  const cell = document.createElement('td');
  cell.textContent = String(value ?? '');
  return cell;
}

function renderEmptyRow(message) {
  if (!tableBody) return;
  tableBody.replaceChildren();
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = 7;
  cell.className = 'empty-state';
  cell.textContent = message;
  row.appendChild(cell);
  tableBody.appendChild(row);
}

function renderOrders(orders) {
  if (!tableBody) return;
  if (!Array.isArray(orders) || orders.length === 0) {
    renderEmptyRow('No hay pedidos registrados.');
    return;
  }

  tableBody.replaceChildren();
  orders.forEach((pedido) => {
    const row = document.createElement('tr');

    const direccion = pedido.direccion_envio || 'No registrada';
    row.append(
      createCell(pedido.id_pedido),
      createCell(pedido.fecha_pedido),
      createCell(pedido.estado_pedido),
      createCell(formatPrice(pedido.total)),
      createCell(direccion),
    );

    const envioCell = document.createElement('td');
    const select = document.createElement('select');
    select.setAttribute('aria-label', `Estado de envío del pedido ${pedido.id_pedido}`);
    const estadoActual = ESTADOS_ENVIO.includes(pedido.estado_envio)
      ? pedido.estado_envio
      : 'Pendiente';
    ESTADOS_ENVIO.forEach((estado) => {
      const option = document.createElement('option');
      option.value = estado;
      option.textContent = estado;
      option.selected = estado === estadoActual;
      select.appendChild(option);
    });
    envioCell.appendChild(select);
    row.appendChild(envioCell);

    const actionCell = document.createElement('td');
    actionCell.className = 'table-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-action save';
    button.dataset.action = 'update-envio';
    button.dataset.envioId = String(pedido.id_envio ?? '');
    button.textContent = 'Actualizar';
    button.disabled = !Number.isFinite(Number(pedido.id_envio));
    actionCell.appendChild(button);
    row.appendChild(actionCell);

    tableBody.appendChild(row);
  });
}

async function cargarHistorial() {
  try {
    const orders = await apiRequest('/historial');
    renderOrders(orders);
  } catch (error) {
    console.error('Error al cargar pedidos:', error);
    renderEmptyRow('No se pudieron cargar los pedidos.');
  }
}

tableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action="update-envio"]');
  if (!button) return;

  const idEnvio = Number(button.dataset.envioId);
  const select = button.closest('tr')?.querySelector('select');
  if (!Number.isFinite(idEnvio) || !select) return;

  try {
    const data = await apiRequest(`/envios/${idEnvio}`, {
      method: 'PUT',
      body: { estado_envio: select.value },
    });
    alert(data?.mensaje || 'Estado de envío actualizado.');
    await cargarHistorial();
  } catch (error) {
    alert(error.message || 'No se pudo actualizar el estado del envío.');
  }
});

cargarHistorial();
