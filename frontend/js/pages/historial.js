import { apiRequest } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';
import { getStoredUser } from '../lib/session.js';

const contenedor = document.getElementById('contenedor-historial');

function addInfoLine(card, label, value, valueClass = '') {
  const line = document.createElement('p');
  const strong = document.createElement('strong');
  strong.textContent = `${label}: `;
  const span = document.createElement('span');
  if (valueClass) span.className = valueClass;
  span.textContent = String(value ?? '');
  line.append(strong, span);
  card.appendChild(line);
}

function createOrderCard(pedido) {
  const card = document.createElement('article');
  card.className = 'producto order-card';

  const header = document.createElement('div');
  header.className = 'order-card-header';

  const title = document.createElement('h3');
  title.textContent = `Pedido #${pedido.id_pedido}`;

  const date = document.createElement('p');
  date.className = 'order-date';
  date.textContent = String(pedido.fecha_pedido ?? '');

  header.append(title, date);
  card.appendChild(header);

  addInfoLine(card, 'Estado', pedido.estado_pedido ?? '', 'order-status');
  addInfoLine(card, 'Total', formatPrice(pedido.total), 'precio order-total');
  addInfoLine(card, 'Envío', pedido.direccion_envio || 'No registrada');
  addInfoLine(card, 'Estado Envío', pedido.estado_envio || 'Pendiente', 'badge');

  return card;
}

async function cargarHistorial() {
  if (!contenedor) return;
  contenedor.replaceChildren();

  try {
    const data = await apiRequest('/historial');
    if (!Array.isArray(data) || data.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No tienes pedidos registrados.';
      contenedor.appendChild(empty);
      return;
    }
    data.forEach((pedido) => contenedor.appendChild(createOrderCard(pedido)));
  } catch (error) {
    console.error('Error al consultar historial:', error);
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No se pudo cargar el historial de pedidos.';
    contenedor.appendChild(empty);
  }
}

const usuario = getStoredUser();
if (!usuario) {
  alert('No has iniciado sesión.');
  window.location.replace('login.html');
} else {
  cargarHistorial();
}
