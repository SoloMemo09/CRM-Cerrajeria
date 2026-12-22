import { apiRequest } from '../lib/api.js';
import { getStoredUser } from '../lib/session.js';

const numeroPedido = document.getElementById('num-pedido');
const usuario = getStoredUser();

if (!numeroPedido) {
  // La pantalla no contiene el contenedor esperado.
} else if (!usuario) {
  numeroPedido.textContent = 'No disponible';
} else {
  try {
    const data = await apiRequest(`/ultimo-pedido/${usuario.id_usuario}`);
    numeroPedido.textContent = data?.id_pedido ? `#ALBA${data.id_pedido}` : 'No disponible';
  } catch (error) {
    console.error('Error al obtener pedido:', error);
    numeroPedido.textContent = 'Error';
  }
}
