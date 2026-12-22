import { apiRequest } from '../lib/api.js';
import { getStoredUser } from '../lib/session.js';

const form = document.getElementById('form-pago');
const message = document.getElementById('mensaje');

function showMessage(text, error = false) {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle('is-error', error);
  message.classList.toggle('is-success', !error && Boolean(text));
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const usuario = getStoredUser();
  if (!usuario) {
    showMessage('Debes iniciar sesión para continuar.', true);
    return;
  }

  const idPedido = localStorage.getItem('ultimoPedido');
  if (!idPedido) {
    showMessage('No se encontró ningún pedido para asociar el pago.', true);
    return;
  }

  const formData = new FormData(form);
  const metodoPago = String(formData.get('metodo_pago') || 'Pago simulado');
  const referencia = String(formData.get('referencia') || '').trim();

  const pago = {
    metodo_pago: metodoPago,
    id_pedido: Number(idPedido),
    ...(referencia ? { referencia } : {}),
  };

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    const data = await apiRequest('/pagos', { method: 'POST', body: pago });
    if (data?.exito === false) {
      showMessage(data.mensaje || 'No se pudo procesar el pago simulado.', true);
      return;
    }

    showMessage(data?.mensaje || 'Pago simulado registrado correctamente.');
    form.reset();
    localStorage.removeItem('ultimoPedido');
    setTimeout(() => {
      window.location.href = 'confirmacion.html';
    }, 1000);
  } catch (error) {
    showMessage(error.message || 'No se pudo procesar el pago simulado.', true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});
